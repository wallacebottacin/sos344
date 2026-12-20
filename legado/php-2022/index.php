<?php

require __DIR__ . "/source/autoload.php";

session();

if (!session()->has("id")) {
    header("Location:" . CONF_URL_BASE . "/login.php");
}

require __DIR__ . "/header.php";

echo "<div class='container mt-1 pt-1'>";
if (isset($_GET["error"])){

    $message = new \Source\Core\Message();

    echo "<div class='d-flex justify-content-center mt-5'>";

    if ($_GET["error"] == "emptyinput") {
        echo $message->error("O campo não pode estar vazio.");
    }
    if ($_GET["error"] == "longname") {
        echo $message->error("Nome digitado é muito longo. Digite um nome mais curto.");
    }
    if ($_GET["error"] == "notfound") {
        echo $message->error("Nenhum medicamento encontrado com essa grafia. Tente novamente!");
    }
    if ($_GET["error"] == "shortname") {
        echo $message->error("É necessário digitar pelo menos 3 caracteres para realizar a busca. Tente novamente!");
    }
    if ($_GET["error"] == "logicproblem") {
        echo $message->error("Estamos passando por instabilidades. Por favor, contacte a equipe técnica pelo e-mail contato@supervisaoclinica.com.br.");
    }

    echo "</div>";
}

?>
    <div class="container mt-5">
        <div class="d-flex align-self-center justify-content-center">
            <img src="<?= CONF_URL_BASE . "/source/img/sos344.png" ?>" width="272" alt="">
        </div>
    </div>
    <div class="d-flex justify-content-center mt-5">
        <form action='<? echo CONF_URL_BASE ?>/resultado.php' method='POST'>
            <?= ($error ?? ""), csrf_input(); ?>
            <div class="text-center mb-3 input-group-lg">
                <label for="buscaLabel" class="form-label">Digite o medicamento controlado</label>
                <input type="text" class="form-control" id="buscaLabel" style="border-radius: 20px;" name="busca" aria-describedby="buscaHelper" autocomplete="off" inputmode="search" required>
                <div id="buscaHelper" class="form-text text-center">Use preferencialmente o nome do princípio ativo</div>
            </div>
            <div class="text-center">
                <button type="submit" name="submit" class="btn btn-info" style="border-radius: 20px;">PROCURAR</button>
            </div>  
        </form>
    </div>
</div>

<?php
require __DIR__ . "/footer.php"; ?>