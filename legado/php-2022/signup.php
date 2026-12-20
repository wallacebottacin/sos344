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
         * Se estiver tudo ok, ele cria um novo usuário a partir do método bootstrap,
         * usando cada atributo do objeto $data para compor o objeto User
         */
        $user = new \Source\Models\User();
        $user->bootstrap(
            $data->first_name,
            $data->last_name,
            $data->email,
            $data->password
        );

        /**
         * Tenta realizar o salvamento na BD, se não conseguir gera um erro,
         * se conseguir ele diz que deu tudo certo.
         */
        if (!$user->save()) {
            $error = $user->message();
        } else {
            session()->set("id", $user->id);
            session()->set("email", $user->email);
            session()->set("first_name", $user->first_name);
            session()->set("last_name", $user->last_name);
            
            // Redireciona para a página inicial com o usuário logado
            header("Location:" . CONF_URL_BASE . "/index.php");
        }
    }
}

require __DIR__ . "/header.php";

echo "<div class='container-sm' style='text-align: center'>
<h2 class='fw-light fs-1' style='color: #878787'>Cadastro</h2>
</div>";

require __DIR__ . "/form.php";