
import resend
from config import settings


LOGO_URL = "https://snailink.pages.dev/assets/img/logo.png"
BANNER_URL = "https://snailink.pages.dev/assets/img/banner.jpg"


def _email_header():
    return f"""
    <div style="font-family: 'Courier New', monospace; max-width: 520px; margin: 0 auto;
                background: #faf9f6; border: 3px solid #2d5016; border-radius: 0;">
        <div style="background: #eae5d8; padding: 0; border-bottom: 2px solid #d4cfc4;">
            <img src="{BANNER_URL}" alt="Snailink"
                 style="width: 100%; display: block; image-rendering: auto;" />
        </div>
        <div style="text-align: center; padding: 20px 24px 0;">
            <img src="{LOGO_URL}" alt="Snailink Logo"
                 style="width: 48px; height: 48px; margin-bottom: 8px;" />
            <h1 style="color: #2d5016; font-size: 20px; margin: 0; font-family: monospace;">
                Snailink
            </h1>
            <p style="color: #6b6b6b; font-size: 11px; margin-top: 4px;">
                Sistema de Detección de Caracol Gigante Africano
            </p>
        </div>
    """


def _email_footer():
    return """
        <div style="padding: 16px 24px; text-align: center; border-top: 1px dashed #d4cfc4;
                    margin-top: 24px;">
            <p style="color: #9a9a9a; font-size: 9px; margin: 0;">
                © 2026 Snailink — Si no solicitaste este email, ignóralo.
            </p>
        </div>
    </div>
    """


def send_otp_email(to_email: str, otp_code: str) -> bool:

    resend.api_key = settings.RESEND_API_KEY

    try:
        resend.Emails.send({
            "from": settings.FROM_EMAIL,
            "to": [to_email],
            "subject": f"🐌 Snailink — Tu código de verificación: {otp_code}",
            "html": f"""
            {_email_header()}
                <div style="padding: 24px;">
                    <div style="background: #fff; border: 2px solid #d4cfc4; padding: 24px;
                                text-align: center;">
                        <p style="color: #2c2c2c; font-size: 14px; margin: 0 0 16px;">
                            Tu código de verificación es:
                        </p>
                        <div style="font-size: 32px; font-weight: bold; color: #2d5016;
                                    letter-spacing: 8px; padding: 16px; background: #e8f0e0;
                                    border: 2px dashed #2d5016; display: inline-block;">
                            {otp_code}
                        </div>
                        <p style="color: #9a9a9a; font-size: 11px; margin-top: 16px;">
                            Este código expira en {settings.OTP_EXPIRY_MINUTES} minutos.
                        </p>
                    </div>
                </div>
            {_email_footer()}
            """,
        })
        return True
    except Exception as e:
        print(f"[EMAIL] Error enviando OTP a {to_email}: {e}")
        return False


def send_alert_email(to_email: str, device_name: str, confidence: float) -> bool:

    resend.api_key = settings.RESEND_API_KEY

    try:
        resend.Emails.send({
            "from": settings.FROM_EMAIL,
            "to": [to_email],
            "subject": f"🚨 Snailink — ¡Caracol detectado en {device_name}!",
            "html": f"""
            {_email_header()}
                <div style="padding: 24px;">
                    <div style="background: #f8e8e8; border: 2px solid #9b2c2c; padding: 24px;
                                text-align: center;">
                        <h2 style="color: #9b2c2c; font-size: 18px; margin: 0 0 16px;">
                            🚨 ¡ALERTA DE DETECCIÓN!
                        </h2>
                        <p style="color: #2c2c2c; font-size: 14px; margin-bottom: 12px;">
                            Se ha detectado un <strong>Caracol Gigante Africano</strong>
                            en el nodo <strong>{device_name}</strong>.
                        </p>
                        <div style="background: #fff; border: 2px solid #d4cfc4; padding: 12px;
                                    display: inline-block; margin-bottom: 16px;">
                            <span style="font-size: 12px; color: #6b6b6b;">Confianza:</span>
                            <strong style="font-size: 18px; color: #9b2c2c; margin-left: 8px;">
                                {confidence:.1%}
                            </strong>
                        </div>
                        <p style="color: #6b6b6b; font-size: 12px;">
                            Revisa tu panel en
                            <a href="https://snailink.pages.dev/#/dashboard"
                               style="color: #2d5016; font-weight: bold;">
                                snailink.pages.dev
                            </a>
                            para más detalles.
                        </p>
                    </div>
                </div>
            {_email_footer()}
            """,
        })
        return True
    except Exception as e:
        print(f"[EMAIL] Error enviando alerta a {to_email}: {e}")
        return False
