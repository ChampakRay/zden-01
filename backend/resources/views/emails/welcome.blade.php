<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Zden</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f5f9; font-family:Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 15px;">
        <tr>
            <td align="center">
                <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; background:#ffffff; border-radius:12px; overflow:hidden;">
                    <tr>
                        <td style="background:#4F39F6; padding:30px; text-align:center;">
                            <h1 style="color:#ffffff; margin:0; font-size:28px;">Welcome to Zden!</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:35px 30px; color:#333333; font-size:16px; line-height:1.7;">
                            <h2 style="margin-top:0;">Hello {{ $userName }}!</h2>

                            <p>Thank you for joining Zden. We're excited to have you with us!</p>

                            <p>With Zden, you can turn your creative ideas into beautiful product images using AI.</p>

                            <p>Start exploring, experiment with your ideas, and bring your creativity to life.</p>

                            <p style="text-align:center; margin:30px 0;">
                                <a href="https://zden.in" style="background:#4F39F6; color:#ffffff; padding:13px 28px; text-decoration:none; border-radius:7px; font-weight:bold;">
                                    Visit Zden
                                </a>
                            </p>

                            <p>We're happy to have you here!</p>
                            <p>Best regards,<br><strong>Team Zden</strong></p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background:#f4f5f9; padding:20px; text-align:center; color:#777777; font-size:12px;">
                            © {{ date('Y') }} Zden. All rights reserved.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
