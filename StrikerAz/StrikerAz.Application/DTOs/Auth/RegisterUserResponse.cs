using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

public record RegisterUserResponse(
    Guid UserId,
    string StrikerAzId,
    string FullName,
    string Email
);