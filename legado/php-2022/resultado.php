<?php

require __DIR__ . "/source/autoload.php"; 
// Verifica se tem dados submetidos pelo método POST

session();

if (isset($_POST["submit"])) {

    // Se conecta com a base de dados e com as funções

    // Capta dos dados submetidos e faz verificação de segurança
    $dados = filter_input_array(INPUT_POST, FILTER_SANITIZE_SPECIAL_CHARS);
    $medicamento = stringSanitize($dados['busca']);

    // INÍCIO DA DETECÇÃO E MANEJO DE ERROS
    // Detecta se existe algum campo vazio
    if (empty($medicamento)) {
        header("Location:" . CONF_URL_BASE . "/index.php?error=emptyinput");
        exit();
    }

    // Verifica se o medicamento tem mais de 50 caracteres
    if(strlen($medicamento) > 50) {
        header("Location:" . CONF_URL_BASE . "/index.php?error=longname");
        exit();
    }

    // Verifica se o medicamento tem menos de 3 caracteres
    if(strlen($medicamento) < 3) {
        header("Location:" . CONF_URL_BASE . "/index.php?error=shortname");
        exit();
    }

    /**
     * Cria os objetos que serão usados para as buscas
     */
    $generico = new \Source\Models\Controlado();
    $comercial = new \Source\Models\Comercial();

    /**
     * Realiza as buscas tanto em genéricos como nos produtos comerciais
     */
    $buscaGenerico = $generico->findAllBySimilarName($medicamento);
    $buscaComercial = $comercial->findAllBySimilarName($medicamento);

    // var_dump([
    //     "Busca generico" => ($buscaGenerico !== null),
    //     "Busca comercial" => ($buscaComercial !== null),
    //     "Quantidade de princípios ativos da busca comercial" => countArrayComercial($buscaComercial),
    //     "Palavra buscada" => $medicamento
    // ]);

    /**
     * Se nenhum resultado aparecer, retorna um erro notfound
     */
    if ($buscaComercial === null AND $buscaGenerico === null) {
        // var_dump([
        //     "Busca generico" => ($buscaGenerico !== null),
        //     "Busca comercial" => ($buscaComercial !== null),
        //     "Quantidade de princípios ativos da busca comercial" => countArrayComercial($buscaComercial),
        //     "Palavra buscada" => $medicamento,
        //     "Busca generico completa" => $buscaGenerico,
        // ]);
        header("Location:" . CONF_URL_BASE . "/index.php?error=notfound");
    }

    /**
     * Imprime o header da página
     */
    require __DIR__ . "/header.php";

    /**
     * Se encontrar apenas 1 genérico, já mostra o resultado    
     */
    if ($buscaGenerico !== null AND count($buscaGenerico) === 1) {
        $apresentacoes = $comercial->findAllByMedKey($buscaGenerico[0]->data()->nome_med);
        echoPrincipioAtivoArray($buscaGenerico);
        if ($apresentacoes !== null) {
            echoComercialArray($apresentacoes);
        } else {
            echo "<div class='container mb-3 mt-3 rounded-3 d-flex justify-content-center' style='background-color: #861cff;'>
                    <p class='fw-bold fs-6 mt-3 mb-3' style='color: #FFFFFF'>Não existem apresentações comerciais industrializadas disponíveis para <strong>{$buscaGenerico[0]->data()->nome_med}</strong></p>
                </div>";
        }
        
    }

    /**
     * Se encontrar mais de 1 genérico, imprime uma lista com os resultados para o usuário selecionar qual ele deseja
     */
    elseif ($buscaGenerico !== null AND count($buscaGenerico) > 1) {
        echo "<div class='container mb-3 mt-3 rounded-3 d-flex justify-content-center' style='background-color: #ff1c55;'>
                <p class='fw-bold fs-6 mt-3 mb-3' style='color: #FFFFFF'>Mais de um PRINCÍPIO ATIVO contém o termo <strong>'{$medicamento}'</strong>. Por favor, selecione o desejado:</p>
            </div>";
        echoPrincipioAtivoArray($buscaGenerico, "resultadofiltrado", "desativado");
    }

    /**
     * Se encontrar apenas 1 comercial, já mostra o resultado
     */
    if ($buscaComercial !== null AND countArrayComercial($buscaComercial) === 1) {
        //Quando usa-se o método count() e o $buscaGenerico === null, dispara um erro, fiz isso pra evitar
        //Fiz dessa forma para não imprimir duas vezes o nome genérico, pois ele já imprime lá em cima
        if ($buscaGenerico !== null) {
            if (count($buscaGenerico) >= 1) {
                $buscaGenerico = $generico->findAllByExactName($buscaComercial[0]->data()->nome_med);
                echoComercialArray($buscaComercial);
            } else {
                $buscaGenerico = $generico->findAllByExactName($buscaComercial[0]->data()->nome_med);
                echoPrincipioAtivoArray($buscaGenerico);
                echoComercialArray($buscaComercial);
            }
        } else {
            $buscaGenerico = $generico->findAllByExactName($buscaComercial[0]->data()->nome_med);
            echoPrincipioAtivoArray($buscaGenerico);
            echoComercialArray($buscaComercial);
        }
    }

    /**
     * Se encontrar mais de 1 produto comercial, imprime uma lista com os resultados para o usuário selecionar qual ele deseja
     */
    elseif ($buscaComercial !== null AND countArrayComercial($buscaComercial) > 1) {
        echo "<div class='container mb-3 mt-3 rounded-3 d-flex justify-content-center' style='background-color: #ff1c55;'>
                <p class='fw-bold fs-6 mt-3 mb-3' style='color: #FFFFFF'>Mais de um MEDICAMENTO contém o termo <strong>'{$medicamento}'</strong>. Por favor, selecione o desejado:</p>
            </div>";
        echoComercialArray($buscaComercial, "resultadofiltrado", "desativado");
    }

    // var_dump([
    //     "Busca generico" => ($buscaGenerico !== null),
    //     "Busca comercial" => ($buscaComercial !== null),
    //     "Quantidade de princípios ativos da busca comercial" => countArrayComercial($buscaComercial),
    //     "Palavra buscada" => $medicamento
    // ]);

    /**
     * Imprime o footer da página
     */
    require __DIR__ . "/footer.php";

} else {

    // Redireciona para a página abaixo se não encontrar o método POST
    header("Location:" . CONF_URL_BASE . "/index.php");

}