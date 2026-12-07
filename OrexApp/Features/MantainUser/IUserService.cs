using OrexApp.Features.MantainUser.DTOs.UpdateUserRequest;
using OrexApp.Features.MantainUser.DTOs.CreateUserRequest;
using OrexApp.Features.MantainUser.DTOs.UserResponse;

namespace OrexApp.Features.MantainUser.IUserService
{
    public interface IUsersService
    {
        Task<List<UsersResponse>> GetAll();
        Task<UsersResponse?> GetById(string id);
        Task<UsersResponse> CreateAsync(CreateUsersRequest request, string adminId);
        Task<UsersResponse?> UpdateAsync(string id, UpdateUsersRequest request, string adminId);
        Task<bool> ChangeStatusAsync(string id, string adminId, bool novoStatus, string motivo);
    }
}