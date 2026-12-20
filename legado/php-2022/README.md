# Versão original (2022, PHP/MySQL)

Código da primeira versão do SOS344, em PHP com banco MySQL, registrada no INPI (processo BR512023000029-9). Fica aqui como registro histórico; a versão em uso é a versão web da raiz do repositório.

**Esta versão está desatualizada e não deve ser usada na prática.** As regras de receituário foram escritas durante a pandemia de covid-19, quando normas temporárias ampliaram as quantidades por prescrição, e ainda tratavam a Lista C4 (antirretrovirais), que saiu da Portaria 344/98 em 2016. As listas de substâncias e as regras atuais estão na versão nova.

Alterações feitas apenas para a publicação:

- as credenciais do banco de dados saíram de `source/Support/Config.php` e passaram a ser lidas de variáveis de ambiente;
- removidos os arquivos de sessão de usuários, o registro de erros do servidor e arquivos de configuração da hospedagem;
- removido o logotipo da empresa onde o sistema funcionava na época.

O banco de dados (tabelas de substâncias, nomes comerciais e usuários) não fazia parte do código registrado e não está incluído.
