public interface INotificationService
{
    Task<List<NotificationResponse>> GetNotificationsAsync(Guid userId);
    Task CreateNotificationAsync(Guid recipientId, string message);
    Task CreateTypedNotificationAsync(Guid recipientId, string message, string type, Guid relatedId, Guid relatedTeamId);
    Task<int> GetUnreadCountAsync(Guid userId);
    Task MarkAllReadAsync(Guid userId);
}