public interface IMatchListingService
{
    Task<List<MatchListingDto>> GetAllListingsAsync();
    Task<MatchListingDto> UpsertListingAsync(Guid captainUserId, CreateMatchListingDto dto);
    Task RemoveListingAsync(Guid captainUserId);
}
