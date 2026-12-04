using Microsoft.AspNetCore.Identity;

namespace OrexApp.Features.MantainUser.User
{
    public class Users : IdentityUser
    {
        public string Nome { get; set; }
        public string Funcao { get; set; }
        public bool Ativo { get; set; }
        public bool DeveAlterarSenha { get; set; }
        public DateTime DtCadastro { get; set; }
        public DateTime? DtAtualizacao { get; set; }

        public Users()
        {
        }
        public Users (string nome, bool ativo, string funcao)
        {
            Nome = nome;
            Funcao = funcao;
            Ativo = ativo;
            DtCadastro = DateTime.UtcNow;
        }
    }
}