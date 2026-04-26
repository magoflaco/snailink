
import base64
import httpx
from pathlib import Path

from config import settings


async def verify_snail_with_groq(image_path: str) -> dict:

    if not settings.GROQ_API_KEY:
        print("[GROQ] API key not configured, skipping verification")
        return {"confirmed": False, "confidence": "unknown", "raw_response": "no api key"}


    img_bytes = Path(image_path).read_bytes()
    img_b64 = base64.b64encode(img_bytes).decode("utf-8")

    prompt = (
        "Analyze this image carefully. Is there a snail visible in the image? "
        "Respond ONLY in the following JSON format, nothing else:\n"
        '{"snail_detected": true, "confidence": "high"}\n'
        "or\n"
        '{"snail_detected": false, "confidence": "high"}\n'
        'The confidence field should be "high", "medium", or "low".'
    )

    payload = {
        "model": settings.GROQ_MODEL,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{img_b64}",
                        },
                    },
                ],
            }
        ],
        "temperature": 0.1,
        "max_tokens": 100,
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.GROQ_API_KEY}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )

            if resp.status_code != 200:
                print(f"[GROQ] Error HTTP {resp.status_code}: {resp.text[:200]}")
                return {"confirmed": False, "confidence": "error", "raw_response": resp.text[:200]}

            data = resp.json()
            content = data["choices"][0]["message"]["content"].strip()
            print(f"[GROQ] Respuesta: {content}")


            import json
            try:
                parsed = json.loads(content)
                return {
                    "confirmed": parsed.get("snail_detected", False),
                    "confidence": parsed.get("confidence", "unknown"),
                    "raw_response": content,
                }
            except json.JSONDecodeError:

                lower = content.lower()
                confirmed = "true" in lower or "yes" in lower or "snail_detected\": true" in lower
                return {
                    "confirmed": confirmed,
                    "confidence": "parsed",
                    "raw_response": content,
                }

    except Exception as e:
        print(f"[GROQ] Exception: {e}")
        return {"confirmed": False, "confidence": "error", "raw_response": str(e)}
