using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using StrikerAz.Application.Interfaces;
using System;
using System.IO;
using System.Threading.Tasks;

namespace StrikerAz.Infrastructure.Services
{
    public class UploadService : IUploadService
    {
        private readonly IWebHostEnvironment _env;

        public UploadService(IWebHostEnvironment env)
        {
            _env = env;
        }

        public async Task<string> UploadImageAsync(IFormFile file, string folderName)
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("Fayl seçilməyib və ya boşdur.");

            // Basic validation for image
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (Array.IndexOf(allowedExtensions, extension) == -1)
                throw new InvalidOperationException("Yalnız şəkil formatlarına (.jpg, .png, .webp, .gif) icazə verilir.");

            if (file.Length > 5 * 1024 * 1024) // 5 MB limit
                throw new InvalidOperationException("Şəkilin həcmi maksimum 5 MB ola bilər.");

            var uploadsFolder = Path.Combine(_env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads", folderName);

            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var uniqueFileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var fileStream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(fileStream);
            }

            // Return relative path for saving in DB
            return $"/uploads/{folderName}/{uniqueFileName}";
        }
    }
}
