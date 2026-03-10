using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Configuration;
using MimeKit;
using MimeKit.Text;
using StrikerAz.Application.Interfaces;

namespace StrikerAz.Infrastructure.Services
{
    public class MailService : IMailService
    {
        private readonly IConfiguration _config;

        public MailService(IConfiguration config)
        {
            _config = config;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            var host = _config["MailSettings:Host"];
            var port = int.Parse(_config["MailSettings:Port"] ?? "587");
            var mail = _config["MailSettings:Mail"];
            var password = _config["MailSettings:Password"];
            var displayName = _config["MailSettings:DisplayName"];

            var email = new MimeMessage();
            email.From.Add(new MailboxAddress(displayName, mail));
            email.To.Add(MailboxAddress.Parse(toEmail));
            email.Subject = subject;
            email.Body = new TextPart(TextFormat.Html) { Text = body };

            using var smtp = new SmtpClient();
            await smtp.ConnectAsync(host, port, SecureSocketOptions.StartTls);
            await smtp.AuthenticateAsync(mail, password);
            await smtp.SendAsync(email);
            await smtp.DisconnectAsync(true);
        }
    }
}
