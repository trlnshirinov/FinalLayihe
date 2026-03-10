using Microsoft.AspNetCore.Http;
using System.Threading.Tasks;

namespace StrikerAz.Application.Interfaces
{
    public interface IUploadService
    {
        Task<string> UploadImageAsync(IFormFile file, string folderName);
    }
}
