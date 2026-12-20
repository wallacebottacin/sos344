<?php

require __DIR__ . "/source/autoload.php"; 
// Verifica se tem dados submetidos pelo método POST

session();

if (isset($_POST["submit"])) {

    // Se conecta com a base de dados e com as funções

    // Capta dos dados submetidos e faz verificação de segurança
    $dados = filter_input_array(INPUT_POST, FILTER_SANITIZE_SPECIAL_CHARS);

    if (!isset($dados['comercial_id'])){
        $medicamento = stringSanitize($dados['med_id']);
    } else {
        $medicamento = stringSanitize($dados['comercial_id']);
    }
    
    // INÍCIO DA DETECÇÃO E MANEJO DE ERROS
    // Detecta se existe algum campo vazio
    if (empty($medicamento)) {
        header("Location:" . CONF_URL_BASE . "/index.php?error=emptyinput");
        exit();
    }

    /**
     * Cria os objetos que serão usados para as buscas
     */
    $generico = new \Source\Models\Controlado();
    $comercial = new \Source\Models\Comercial();

    /**
     * Imprime o header da página
     */
    require __DIR__ . "/header.php";

    /**
     * Realiza as buscas pelo ID
     */
    if (!isset($dados['comercial_id'])){
        $buscaGenerico = $generico->load($medicamento);
        $buscaComercial = $comercial->findAllByMedKey($buscaGenerico[0]->data()->nome_med);

        echoPrincipioAtivoArray($buscaGenerico, "dispensar");

        if ($buscaComercial === null) {
            echo "<div class='container mb-3 mt-3 rounded-3 d-flex justify-content-center' style='background-color: #861cff;'>
                    <p class='fw-bold fs-6 mt-3 mb-3' style='color: #FFFFFF'>Não existem apresentações comerciais industrializadas disponíveis para <strong>{$buscaGenerico[0]->data()->nome_med}</strong></p>
                </div>";
        } else {
            echoComercialArray($buscaComercial, "dispensar");
        }
        
    } else {
        $buscaComercial = $comercial->load($medicamento);
        $buscaGenerico = $generico->find($buscaComercial[0]->data()->nome_med);
        $listaComerciais = $comercial->findAllByMedKey($buscaComercial[0]->data()->nome_med);
        echoPrincipioAtivoArray($buscaGenerico, "dispensar");
        echoComercialArray($listaComerciais, "dispensar");
    }

    /**
     * Imprime o footer da página
     */
    require __DIR__ . "/footer.php";

} else {

    // Redireciona para a página abaixo se não encontrar o método POST
    header("Location:" . CONF_URL_BASE . "/index.php");

}