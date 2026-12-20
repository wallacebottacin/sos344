<?php

require __DIR__ . "/source/autoload.php";

session();

$post = filter_input_array(INPUT_POST, FILTER_SANITIZE_SPECIAL_CHARS);

if ($post) {
    //Transforma o $_POST (aqui ele está dentro da variável $post) em um objeto
    $data = (object)$post;

    //Verifica o CSRF Token
    if (!csrf_verify($post)) {
        $error = message()->error("Erro ao enviar, tente novamente!");
    } else {
        /**
         * Se estiver tudo ok, localiza o usuário
         */
        $user = (new \Source\Models\User())->findByEmail($data->email);

        /**
         * Verifica se retornou um usuário,
         * se conseguir ele realiza a verificação de senha e login.
         */
        if ($user === null) {
          $error = message()->error("Verifique os dados e tente novamente!");
        } else {
          if (passwd_verify($data->password, $user->password)) {

            session()->set("id", $user->id);
            session()->set("email", $user->email);
            session()->set("first_name", $user->first_name);
            session()->set("last_name", $user->last_name);
            
            // Redireciona para a página inicial com o usuário logado
            header("Location:" . CONF_URL_BASE . "/index.php");

          } else {
            $error = message()->error("Verifique os dados e tente novamente!");
          }
          
        }
    }
}

require __DIR__ . "/header.php";

echo "<div class='container-sm' style='text-align: center'>
<h2 class='fw-light fs-1' style='color: #878787'>Entrar</h2>
</div>";


require __DIR__ . "/login_form.php";