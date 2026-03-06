public interface INotificationService
{
    Task<List<NotificationResponse>> GetNotificationsAsync(Guid userId);
    Task CreateNotificationAsync(Guid recipientId, string message);
}