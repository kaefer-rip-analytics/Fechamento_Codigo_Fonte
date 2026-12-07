using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

using OrexApp.Features.MantainUser.DTOs.UpdateUserRequest;
using OrexApp.Features.MantainUser.DTOs.CreateUserRequest;
using OrexApp.Features.MantainUser.DTOs.UserResponse;
using OrexApp.Features.MantainUser.IUserService;

using OrexApp.Features.MantainUser.DTOs;

namespace OrexApp.Features.MantainUser.UserController
{
    [Authorize(Roles = "ADMIN")]
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly IUsersService _userService;
        private readonly ILogger<UserController> _logger;

        public UserController(IUsersService userService, ILogger<UserController> logger)
        {
            _userService = userService;
            _logger = logger;
        }

        /// <summary>
        /// Recuperar todos os usuários
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<List<UsersResponse>>> GetAll()
        {
            try
            {
                var users = await _userService.GetAll();
                return Ok(users);
            }
            catch (Exception e)
            {
                _logger.LogError(e, "Erro ao buscar usuários");
                return StatusCode(500, "Erro ao buscar usuários");
            }
        }

        /// <summary>
        /// Somente ADM pode visualizar usuário por Id
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<UsersResponse>> GetById(string id)
        {
            try
            {
                var user = await _userService.GetById(id);
                return Ok(user);
            }
            catch (KeyNotFoundException e)
            {
                return NotFound(e.Message);
            }
            catch (Exception e)
            {
                _logger.LogError(e, "Erro ao buscar usuário");
                return StatusCode(500, "Erro ao buscar usuário");
            }
        }

        /// <summary>
        /// Somente ADM pode criar usuário com objeto
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<UsersResponse>> Create([FromBody] CreateUsersRequest dto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var adminId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                
                if (string.IsNullOrWhiteSpace(adminId))
                    return Unauthorized();

                var user = await _userService.CreateAsync(dto, adminId);
                return CreatedAtAction(nameof(GetById), new { id = user.Id }, user);
            }
            catch (InvalidOperationException e)
            {
                return BadRequest(e.Message);
            }
            catch (Exception e)
            {
                _logger.LogError(e, "Erro ao criar usuário");
                return StatusCode(500, "Erro ao criar usuário");
            }
        }

        /// <summary>
        /// Somente ADM pode atualizar usuário com objeto
        /// </summary>
        [HttpPut("{id}")]
        public async Task<ActionResult<UsersResponse>> Update(string id, [FromBody] UpdateUsersRequest dto)
        {
            try
            {
                var adminId = User.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(adminId))
                    return Unauthorized();

                var user = await _userService.UpdateAsync(id, dto, adminId);
                return Ok(user);
            }
            catch (InvalidOperationException e)
            {
                return BadRequest(e.Message);
            }
            catch (KeyNotFoundException e)
            {
                return NotFound(e.Message);
            }
            catch (Exception e)
            {
                _logger.LogError(e, "Erro ao atualizar usuário");
                return StatusCode(500, "Erro ao atualizar usuário");
            }
        }

        /// <summary>
        /// Somente ADM pode visualizar exclui um usuário por Id
        /// </summary>
        [HttpPatch("{id}/status")]
        public async Task<ActionResult> AlterarStatus(string id, [FromBody] ChangeUserStatusRequest request)
        {
            try
            {
                var administradorId = User.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrWhiteSpace(administradorId))
                    return Unauthorized();

                if (request.NovoStatus is not bool novoStatus)
                    return BadRequest("Informe o novo status.");

                var alterado = await _userService.ChangeStatusAsync(
                    id, administradorId, novoStatus, request.Motivo);

                if (!alterado)
                    return NotFound("Usuário não encontrado.");

                return NoContent();
            }
            catch (KeyNotFoundException e)
            {
                return NotFound(e.Message);
            }
            catch (InvalidOperationException e)
            {
                return BadRequest(e.Message);
            }
            catch (Exception e)
            {
                _logger.LogError(e, "Erro ao Inativar usuário");
                return StatusCode(500, "Erro ao Inativar usuário");
            }
        }
    }
}