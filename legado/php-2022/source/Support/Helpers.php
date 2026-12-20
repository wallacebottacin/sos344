<?php

/**
 * ################
 * ### VALIDATE ###
 * ################
 */

use Source\Core\Message;

/**
 * Verifica se é um e-mail válido
 * @param string $email
 * @return bool
 */
function is_email(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}


/**
 * Valida o tamanho da senha
 * @param string $password
 * @return bool
 */
function is_passwd(string $password): bool
{
    if (password_get_info($password)['algo']) {
        return true;
    }

    return (mb_strlen($password) >= CONF_PASSWD_MIN_LEN && mb_strlen($password) <= CONF_PASSWD_MAX_LEN ? true : false);
}

/**
 * Simplificador para criar hash para a senha, mantendo os parâmetros definidos na Config
 * @param string $password
 * @return string
 */
function passwd(string $password): string
{
    return password_hash($password, CONF_PASSWD_ALGO, CONF_PASSWD_OPTION);
}


/**
 * Atalho para a função nativa "password_hash", para que se
 * existir mudança nela no futuro, consiga-se trocar
 * para a nova versão em toda a aplicação de uma vez.
 * $password é a senha digitada pelo usuário
 * $hash é a senha em hash que está no banco de dados
 * @param string $password
 * @param string $hash
 * @return bool
 */
function passwd_verify(string $password, string $hash): bool
{
    return password_verify($password, $hash);
}


/**
 * Atalho para a função nativa "password_needs_rehash", para que se
 * existir mudança nela no futuro, consiga-se trocar
 * para a nova versão em toda a aplicação de uma vez.
 * @param string $hash
 * @return bool
 */
function passwd_rehash(string $hash): bool
{
    return password_needs_rehash($hash, CONF_PASSWD_ALGO, CONF_PASSWD_OPTION);
}


/**
 * Coloca o CSRF Token da Sessão no formulário
 * @return string
 */
function csrf_input(): string
{
    //Cria um CSRF Token para a sessão
    session()->csrf();

    //Insere o CSRF Token no form
    return "<input type='hidden' name='csrf' value='" . (session()->csrf_token ?? "") . "'/>";
}


/**
 * Valida se o CSRF Token do formulário é o mesmo da Sessão
 * @param $request
 * @return bool
 */
function csrf_verify($request): bool
{
    if (empty(session()->csrf_token) || empty($request['csrf']) || $request['csrf'] != session()->csrf_token) {
        return false;
    }
    return true;
}



/**
 * ##############
 * ### STRING ###
 * ##############
 */

/**
 * Cria um slug a partir da string
 * Seguindo o padrão: essa-e-uma-string-transformada-em-slug
 * @param string $string
 * @return string
 */
function str_slug(string $string): string
{
    $string = filter_var(mb_strtolower($string), FILTER_SANITIZE_STRIPPED);
    $formats = 'ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜüÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûýýþÿRr"!@#$%&*()_-+={[}]/?;:.,\\\'<>°ºª';
    $replace = 'aaaaaaaceeeeiiiidnoooooouuuuuybsaaaaaaaceeeeiiiidnoooooouuuyybyRr                                 ';
    $slug = str_replace(["-----", "----", "---", "--"], "-", str_replace(" ", "-", trim(strtr(utf8_decode($string), utf8_decode($formats), $replace))));
    return $slug;
}


/**
 * Cria uma string em studly case
 * Seguindo o padrão: EssaEUmaStringEmStudlyCase
 * @param string $string
 * @return string
 */
function str_studly_case(string $string): string
{
    $string = str_slug($string);
    $studlyCase = str_replace(" ", "", mb_convert_case(str_replace("-", " ", $string), MB_CASE_TITLE));
    return $studlyCase;
}


/**
 * Cria uma string em Camel Case
 * Seguindo o padrão: essaEUmaStringEmCamelCase
 * @param string $string
 * @return string
 */
function str_camel_case(string $string): string
{
    return lcfirst(str_studly_case($string));
}


/**
 * Cria uma string em Título
 * Seguindo o padrão: Essa É Uma String Em Título
 * @param string $string
 * @return string
 */
function str_title(string $string): string
{
    return mb_convert_case(filter_var($string, FILTER_SANITIZE_SPECIAL_CHARS), MB_CASE_TITLE);
}


/**
 * Limita a quantidade de palavras de uma string
 * @param string $string
 * @param int $int
 * @param string $pointer
 * @return string
 */
function str_limit_word(string $string, int $limit, string $pointer = "..."): string
{
    $string = trim(filter_var($string, FILTER_SANITIZE_SPECIAL_CHARS));
    $arrWords = explode(" ", $string);
    $numWords = count($arrWords);

    if ($numWords < $limit) {
        return $string;
    }

    $words = implode(" ", array_slice($arrWords, 0, $limit));
    return "{$words}{$pointer}";
}


/**
 * Limita a quantidade de caracteres de uma string
 * @param string $string
 * @param int $int
 * @param string $pointer
 * @return string
 */
function str_limit_chars(string $string, int $limit, string $pointer = "..."): string
{
    $string = trim(filter_var($string, FILTER_SANITIZE_SPECIAL_CHARS));

    if (mb_strlen($string) <= $limit) {
        return $string;
    }

    $chars = mb_substr($string, 0, mb_strrpos(mb_substr($string, 0, $limit), " "));
    return "{$chars}{$pointer}";
}

/**
 * Sanitiza uma string
 * @param string $string
 * @return string
 */
function stringSanitize(string $string): string
{
    $string = trim(stripslashes(htmlspecialchars(filter_var($string, FILTER_SANITIZE_SPECIAL_CHARS))));

    return $string;
}

/**
 * Retorna uma string pronta para ser usada no echo;
 * @param string $string
 */
function echoTitle(string $string, $value = 1)
{
    $string = "<div class='container d-flex justify-content-center'>
                <p class='fs-{$value}'>{$string}</p>
            </div>";

    echo $string;
}




/**
 * ####################
 * ### PRINT ARRAYS ###
 * ####################
 */

/**
 * Imprime uma um emblema para a receita
 */
function echoAlerta($mensagem)
{
    echo "<div class='container rounded-3' style='background-color: #ff2b67;'>
        <p class='fw-light mt-0 mb-2 ms-2 text-wrap' style='color: #FFFFFF; font-size: 12px;'>Atenção: $mensagem</p>
        </div>";
}


/**
 * Imprime uma um emblema para a receita
 */
function echoEmblemaReceita($lista_ajustada, $findGeneric)
{
    if (empty($lista_ajustada)) {

        if ($findGeneric[0]->data()->lista === "A1"){
            $cor = A1()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "A2") {
            $cor = A2()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "A3") {
            $cor = A3()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "B1") {
            $cor = B1()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "B2") {
            $cor = B2()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "C1") {
            $cor = C1()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "C2") {
            $cor = C2()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "C3") {
            $cor = C3()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "C4") {
            $cor = C4()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "C5") {
            $cor = C5()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "D1") {
            $cor = D1()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "D2") {
            $cor = D2()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } elseif ($findGeneric[0]->data()->lista === "ATM") {
            $cor = A1()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$findGeneric[0]->data()->lista}</strong></span>
                    </div>
                </div>";
        } else {
            echo "Erro de identificação";
        }
    } else {
        if ($lista_ajustada === "RCE"){
            $cor = RCE()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-2 pb-2 ps-3 pe-3 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-4'><strong>{$lista_ajustada}</strong></span>
                    </div>
                </div>";
        } elseif ($lista_ajustada === "SIMPLES" OR $lista_ajustada === "SIMPLES2") {
            $cor = "#FFFFFF";
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                    <div class='pt-1 pb-1 ps-1 pe-1 rounded-pill border border-secondary' style='background-color:{$cor};'>
                        <span class='text-center align-middle fs-6'><strong>Simples</strong></span>
                    </div>
                </div>";
        } elseif ($lista_ajustada === "A3") {
            $cor = A3()->corDaReceita;
            echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                <div class='pt-2 pb-2 ps-3 pe-3 rounded-pill' style='background-color:{$cor};'>
                    <span class='text-center align-middle fs-4'><strong>{$lista_ajustada}</strong></span>
                </div>
            </div>";
        }
    }
}

/**
 * Imprime uma array associativa para formação de listas
 * @param array $array
 */
function echoComercialArray(array $array, $filtrarResultado = "dispensar", $emblema = "ativado")
{

    //Inicia a impressão dos resultados
    foreach($array as $key => $value) {

        //Busca info sobre o princípio ativo para ser usado nas impressões abaixo
        $genericoObj = new \Source\Models\Controlado();
        $findGeneric = $genericoObj->findAllBySimilarName($value->data()->nome_med);

        //Imprime os medicamentos genéricos
        if ($value->data()->nome_comercial === "M3D_G3N3R1C0") {
            echo "<div class='container mb-3 mt-3 rounded-3' style='background-color: #FFFFFF;'>
                    <div class='row pb-0'>
                        <div class='col'>
                            <div class='row'>
                                <p class='fw-bold mt-2 mb-0 ms-4' style='color: #ffc800'><img src='" . CONF_URL_BASE . "/source/img/generico_icon.png' width='16' height='16'> Medicamento Genérico</p>
                            </div>
                            <div class='row'>
                                <span class='fw-bold mt-0 mb-0 ms-4 fs-5' style='color: #303030'>{$value->data()->nome_med}</span>
                                <span class='fw-bold mt-0 mb-0 ms-4 fs-6' style='color: #8f8f8f;'>{$value->data()->laboratorio}</span>
                            </div>
                            <div class='row'>
                                <span class='fw-light mt-0 mb-0 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>Todos os princípios ativos: {$value->data()->substancias}</span>
                                <span class='fw-light mt-0 mb-2 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>{$value->data()->apresentacao}</span>
                                </div></div>";

            if ($emblema === "ativado") {
                $lista_ajustada = $value->data()->lista_ajustada;
                echoEmblemaReceita($lista_ajustada, $findGeneric);
            }
                     
            echo "  <div class='col-2 d-flex align-self-center justify-content-center' stlyle='width: 500px;'>
                        <form action='". CONF_URL_BASE . "/{$filtrarResultado}.php' method='POST'>
                            ";
                            echo csrf_input();
                            echo "<input type='hidden' name='comercial_id' value='{$value->data()->comercial_id}' required>
                            <button class='border-0 rounded-pill' type='submit' name='submit' style='background-color: #FFFFFF;'><p class='text-center mb-0' style='color: #2e2e2e;'><svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' fill='currentColor' class='bi bi-chevron-right' viewBox='0 0 16 16'> <path fill-rule='evenodd' d='M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z'/></svg></p></button>
                        </form>
                    </div>
                </div>";
                if (!empty($value->data()->comentarios_lista_ajustada)) {
                    echoAlerta($value->data()->comentarios_lista_ajustada);
                }
            echo "</div>";
        }
    }


    //Imprime as apresentações de referência
    foreach($array as $key => $value) {
        if ($value->data()->nome_comercial !== "M3D_G3N3R1C0" AND $value->data()->tipo_produto === "Novo") {
            echo "<div class='container mb-3 mt-3 rounded-3' style='background-color: #FFFFFF;'>
            <div class='row pb-0'>
                <div class='col'>
                    <div class='row'>
                        <p class='fw-bold mt-2 mb-0 ms-4' style='color: #FF66C4'><img src='" . CONF_URL_BASE . "/source/img/new_icon.png' width='16' height='16'> Medicamento Novo</p>
                    </div>
                    <div class='row'>
                        <span class='fw-bold mt-0 mb-0 ms-4 fs-5' style='color: #303030'>{$value->data()->nome_comercial}</span>
                        <span class='fw-bold mt-0 mb-0 ms-4 fs-6' style='color: #8f8f8f;'>{$value->data()->laboratorio}</span>
                    </div>
                    <div class='row'>
                        <span class='fw-light mt-0 mb-0 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>Todos os princípios ativos: {$value->data()->substancias}</span>
                        <span class='fw-light mt-0 mb-2 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>{$value->data()->apresentacao}</span>
                        </div></div>";

            if ($emblema === "ativado") {
                $lista_ajustada = $value->data()->lista_ajustada;
                echoEmblemaReceita($lista_ajustada, $findGeneric);
            }
            
            echo "  <div class='col-2 d-flex align-self-center justify-content-center' stlyle='width: 500px;'>
                        <form action='". CONF_URL_BASE . "/{$filtrarResultado}.php' method='POST'>
                        ";
                            echo csrf_input();
                            echo "<input type='hidden' name='comercial_id' value='{$value->data()->comercial_id}' required>
                            <button class='border-0 rounded-pill' type='submit' name='submit' style='background-color: #FFFFFF;'><p class='text-center mb-0' style='color: #2e2e2e;'><svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' fill='currentColor' class='bi bi-chevron-right' viewBox='0 0 16 16'> <path fill-rule='evenodd' d='M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z'/></svg></p></button>
                        </form>
                    </div>
                </div>";
                if (!empty($value->data()->comentarios_lista_ajustada)) {
                    echoAlerta($value->data()->comentarios_lista_ajustada);
                }
            echo "</div>";
        }
    }


     //Imprime as apresentações similares
     foreach($array as $key => $value) {
        if ($value->data()->nome_comercial !== "M3D_G3N3R1C0" AND $value->data()->tipo_produto === "Similar") {
            echo "<div class='container mb-3 mt-3 rounded-3' style='background-color: #FFFFFF;'>
            <div class='row pb-0'>
                <div class='col'>
                    <div class='row'>
                        <p class='fw-bold mt-2 mb-0 ms-4' style='color: #45aeff'><img src='" . CONF_URL_BASE . "/source/img/similar_icon.png' width='16' height='16'> Medicamento Similar</p>
                    </div>
                    <div class='row'>
                        <span class='fw-bold mt-0 mb-0 ms-4 fs-5' style='color: #303030'>{$value->data()->nome_comercial}</span>
                        <span class='fw-bold mt-0 mb-0 ms-4 fs-6' style='color: #8f8f8f;'>{$value->data()->laboratorio}</span>
                    </div>
                    <div class='row'>
                        <span class='fw-light mt-0 mb-0 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>Todos os princípios ativos: {$value->data()->substancias}</span>
                        <span class='fw-light mt-0 mb-2 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>{$value->data()->apresentacao}</span>
                        </div></div>";

            if ($emblema === "ativado") {
                $lista_ajustada = $value->data()->lista_ajustada;
                echoEmblemaReceita($lista_ajustada, $findGeneric);
            }
            
            echo "  <div class='col-2 d-flex align-self-center justify-content-center' stlyle='width: 500px;'>
                        <form action='". CONF_URL_BASE . "/{$filtrarResultado}.php' method='POST'>
                        ";
                            echo csrf_input();
                            echo "<input type='hidden' name='comercial_id' value='{$value->data()->comercial_id}' required>
                            <button class='border-0 rounded-pill' type='submit' name='submit' style='background-color: #FFFFFF;'><p class='text-center mb-0' style='color: #2e2e2e;'><svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' fill='currentColor' class='bi bi-chevron-right' viewBox='0 0 16 16'> <path fill-rule='evenodd' d='M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z'/></svg></p></button>
                        </form>
                    </div>
                </div>";
                if (!empty($value->data()->comentarios_lista_ajustada)) {
                    echoAlerta($value->data()->comentarios_lista_ajustada);
                }
            echo "</div>";
        }
    }


    //Imprime as apresentações biológicas
    foreach($array as $key => $value) {
    if ($value->data()->nome_comercial !== "M3D_G3N3R1C0" AND $value->data()->tipo_produto === "Biológico") {
        echo "<div class='container mb-3 mt-3 rounded-3' style='background-color: #FFFFFF;'>
        <div class='row pb-0'>
            <div class='col'>
                <div class='row'>
                    <p class='fw-bold mt-2 mb-0 ms-4' style='color: #008037'><img src='" . CONF_URL_BASE . "/source/img/bio_icon.png' width='16' height='16'> Medicamento Biológico</p>
                </div>
                <div class='row'>
                    <span class='fw-bold mt-0 mb-0 ms-4 fs-5' style='color: #303030'>{$value->data()->nome_comercial}</span>
                    <span class='fw-bold mt-0 mb-0 ms-4 fs-6' style='color: #8f8f8f;'>{$value->data()->laboratorio}</span>
                </div>
                <div class='row'>
                    <span class='fw-light mt-0 mb-0 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>Todos os princípios ativos: {$value->data()->substancias}</span>
                    <span class='fw-light mt-0 mb-2 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>{$value->data()->apresentacao}</span>
                    </div></div>";

        if ($emblema === "ativado") {
            $lista_ajustada = $value->data()->lista_ajustada;
            echoEmblemaReceita($lista_ajustada, $findGeneric);
        }
        
            echo "  <div class='col-2 d-flex align-self-center justify-content-center' stlyle='width: 500px;'>
                        <form action='". CONF_URL_BASE . "/{$filtrarResultado}.php' method='POST'>
                        ";
                            echo csrf_input();
                            echo "<input type='hidden' name='comercial_id' value='{$value->data()->comercial_id}' required>
                            <button class='border-0 rounded-pill' type='submit' name='submit' style='background-color: #FFFFFF;'><p class='text-center mb-0' style='color: #2e2e2e;'><svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' fill='currentColor' class='bi bi-chevron-right' viewBox='0 0 16 16'> <path fill-rule='evenodd' d='M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z'/></svg></p></button>
                        </form>
                    </div>
                </div>";
                if (!empty($value->data()->comentarios_lista_ajustada)) {
                    echoAlerta($value->data()->comentarios_lista_ajustada);
                }
            echo "</div>";
    }
}


    foreach($array as $key => $value) {
        if ($value->data()->nome_comercial !== "M3D_G3N3R1C0" AND $value->data()->tipo_produto === "Específico") {
            echo "<div class='container mb-3 mt-3 rounded-3' style='background-color: #FFFFFF;'>
            <div class='row pb-0'>
                <div class='col'>
                    <div class='row'>
                        <p class='fw-bold mt-2 mb-0 ms-4' style='color: #EE2638'><img src='" . CONF_URL_BASE . "/source/img/espe_icon.png' width='16' height='16'> Medicamento Específico</p>
                    </div>
                    <div class='row'>
                        <span class='fw-bold mt-0 mb-0 ms-4 fs-5' style='color: #303030'>{$value->data()->nome_comercial}</span>
                        <span class='fw-bold mt-0 mb-0 ms-4 fs-6' style='color: #8f8f8f;'>{$value->data()->laboratorio}</span>
                    </div>
                    <div class='row'>
                        <span class='fw-light mt-0 mb-0 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>Todos os princípios ativos: {$value->data()->substancias}</span>
                        <span class='fw-light mt-0 mb-2 ms-4 text-wrap' style='color: #8f8f8f; font-size: 12px;'>{$value->data()->apresentacao}</span>
                        </div></div>";
    
            $lista_ajustada = $value->data()->lista_ajustada;            
            echoEmblemaReceita($lista_ajustada, $findGeneric);
            
            echo "  <div class='col-2 d-flex align-self-center justify-content-center' stlyle='width: 500px;'>
                        <form action='". CONF_URL_BASE . "/{$filtrarResultado}.php' method='POST'>
                        ";
                            echo csrf_input();
                            echo "<input type='hidden' name='comercial_id' value='{$value->data()->comercial_id}' required>
                            <button class='border-0 rounded-pill' type='submit' name='submit' style='background-color: #FFFFFF;'><p class='text-center mb-0' style='color: #2e2e2e;'><svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' fill='currentColor' class='bi bi-chevron-right' viewBox='0 0 16 16'> <path fill-rule='evenodd' d='M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z'/></svg></p></button>
                        </form>
                    </div>
                </div>";
                if (!empty($value->data()->comentarios_lista_ajustada)) {
                    echoAlerta($value->data()->comentarios_lista_ajustada);
                }
            echo "</div>";

        }
    }

}

/**
 * Imprime uma array associativa para formação de listas
 * @param array $array
 */
function echoPrincipioAtivoArray(array $array, $filtrarResultado = "dispensar", $emblema = "ativado")
{
    // <img src='" . CONF_URL_BASE . "/source/img/med_dcb.png' alt='Princípio ativo {$value->data()->nome_med} na nomenclatura da Denominação Comum Brasileira'>
                    
    foreach($array as $key => $value) {
        echo "<div class='container mb-3 mt-3 rounded-3' style='background-color: #FFFFFF;'>
                <div class='row pb-0'>
                    <div class='col'>
                        <div class='row'>
                        <p class='fw-bold mt-2 mb-0 ms-4' style='color: #8affda'>
                        <svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='currentColor' class='bi bi-droplet-fill' viewBox='0 0 16 16'>
                            <path d='M8 16a6 6 0 0 0 6-6c0-1.655-1.122-2.904-2.432-4.362C10.254 4.176 8.75 2.503 8 0c0 0-6 5.686-6 10a6 6 0 0 0 6 6ZM6.646 4.646l.708.708c-.29.29-1.128 1.311-1.907 2.87l-.894-.448c.82-1.641 1.717-2.753 2.093-3.13Z'/>
                        </svg>
                        Princípio ativo</p>
                        </div>
                        <div class='row'>
                            <p class='fw-bold mt-1 mb-2 ms-4 fs-5' style='color: #303030'>{$value->data()->nome_med}</p>
                        </div>
                    </div>";

        if ($emblema === "ativado") {
            if ($value->data()->lista === "A1"){
                $cor = A1()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "A2") {
                $cor = A2()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "A3") {
                $cor = A3()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "B1") {
                $cor = B1()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "B2") {
                $cor = B2()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "C1") {
                $cor = C1()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "C2") {
                $cor = C2()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "C3") {
                $cor = C3()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "C4") {
                $cor = C4()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "C5") {
                $cor = C5()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "D1") {
                $cor = D1()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "D2") {
                $cor = D2()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } elseif ($value->data()->lista === "ATM") {
                $cor = A1()->corDaReceita;
                echo "<div class='col-2 d-flex align-self-center justify-content-center'>
                        <div class='pt-2 pb-2 ps-2 pe-2 rounded-pill border border-secondary' style='background-color:{$cor};'>
                            <span class='text-center align-middle fs-4'><strong>{$value->data()->lista}</strong></span>
                        </div>
                    </div>";
            } else {
                echo "Erro de identificação";
            }
        }
                    
            echo "  <div class='col-2 d-flex align-self-center justify-content-center' stlyle='width: 500px;'>
                        <form action='". CONF_URL_BASE . "/{$filtrarResultado}.php' method='POST'>
                        ";
                            echo csrf_input();
                            echo "<input type='hidden' name='med_id' value='{$value->data()->med_id}' required>
                            <button class='border-0 rounded-pill' type='submit' name='submit' style='background-color: #FFFFFF;'><p class='text-center mb-0' style='color: #2e2e2e;'><svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' fill='currentColor' class='bi bi-chevron-right' viewBox='0 0 16 16'> <path fill-rule='evenodd' d='M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z'/></svg></p></button>
                        </form>
                    </div>
                </div>";
        echo "</div>";
    }
}

/**
 * Conta o número de medicamentos comerciais com o mesmo princípio ativo genérico
 * @param array $array
 * @return null|int
 */
function countArrayComercial(?array $array): ?int
{
    if ($array !== null) {

        $count = 0;
        $principioAtivo = "";

        foreach($array as $key => $value) {
                if (trim($principioAtivo === $value->data()->nome_med)) {
                    //Não faz nada
                } else {
                    $count = $count + 1;
                }
                $principioAtivo = trim($value->data()->nome_med);
        }
        return $count;

    } else {
        return 0;
    }
}


/**
 * ##################
 * ### NAVIGATION ###
 * ##################
 */

/**
 * @param string $path
 * @return string
 */
 function url(string $path): string
 {
    return CONF_URL_BASE . "/" . ($path[0] == "/" ? mb_substr($path, 1) : $path);
 }


/**
 * @param string $url
 */
function redirect(string $url): void
{
    header("HTTP/1.1 302 Redirect");
    if (filter_var($url, FILTER_VALIDATE_URL)){
        header("Location: {$url}");
        exit;
    }

    $location = url($url);
    header("Location: {$location}");
    exit;
}


/**
 * ############
 * ### CORE ###
 * ############
 */

/**
 * @return PDO
 */
function db(): PDO
{
    return \Source\Core\Connect::getInstance();
}

/**
 * @return \Source\Core\Message
 */
function message(): \Source\Core\Message
{
    return new \Source\Core\Message();
}

/**
 * @return \Source\Core\Session
 */
function session(): \Source\Core\Session
{
    return new \Source\Core\Session();
}


/**
 * #############
 * ### MODEL ###
 * #############
 */

/**
 * @return \Source\Models\Controlado
 */
function controlado(): \Source\Models\Controlado
{
    return new \Source\Models\Controlado();
}


/**
 * ###################
 * ### RECEITUÁRIO ###
 * ###################
 */

/**
 * Retorna um Receituário A1
 * @return \Source\Models\Receituario
 */
function A1(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Entorpecentes";
    $receituario->notificacaoDeReceita = true;
    $receituario->tipoDeReceita = "Notificação de Receita A";
    $receituario->corDaReceita = "#FFFE7C";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Injetável: 18 ampolas. Outras formas farmacêuticas: Quantidade para <strong>3 (três)</strong> meses de tratamento";
    $receituario->diasMaxTratamento = 90;
    $receituario->substanciasPorPrescricao = 1;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = true;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    $receituario->detalhes = "Apresentar para VISA local em 72 horas quando emitida em outra unidade federativa";
    
    return $receituario;
}

/**
 * Retorna um Receituário A2
 * @return \Source\Models\Receituario
 */
function A2(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Entorpecentes em concentrações especiais";
    $receituario->notificacaoDeReceita = true;
    $receituario->tipoDeReceita = "Notificação de Receita A";
    $receituario->corDaReceita = "#FFFE7C";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Injetável: 18 ampolas. Outras formas farmacêuticas: Quantidade para <strong>3 (três)</strong> meses de tratamento";
    $receituario->diasMaxTratamento = 90;
    $receituario->substanciasPorPrescricao = 1;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = true;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    $receituario->detalhes = "Apresentar para VISA local em 72 horas quando emitida em outra unidade federativa";
    
    return $receituario;
}

/**
 * Retorna um Receituário A3
 * @return \Source\Models\Receituario
 */
function A3(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Psicotrópicos";
    $receituario->notificacaoDeReceita = true;
    $receituario->tipoDeReceita = "Notificação de Receita A";
    $receituario->corDaReceita = "#FFFE7C";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Injetável: 18 ampolas. Outras formas farmacêuticas: Quantidade para <strong>3 (três)</strong> meses de tratamento";
    $receituario->diasMaxTratamento = 90;
    $receituario->substanciasPorPrescricao = 1;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = true;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    $receituario->detalhes = "Apresentar para VISA local em 72 horas quando emitida em outra unidade federativa";
    
    return $receituario;
}

/**
 * Retorna um Receituário B1
 * @return \Source\Models\Receituario
 */
function B1(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Psicotrópicos";
    $receituario->notificacaoDeReceita = true;
    $receituario->tipoDeReceita = "Notificação de Receita B";
    $receituario->corDaReceita = "#C2E8F9";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Injetável: 18 ampolas. Outras formas farmacêuticas: Quantidade para <strong>6 (seis)</strong> meses de tratamento";
    $receituario->diasMaxTratamento = 180;
    $receituario->substanciasPorPrescricao = 1;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = true;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    
    return $receituario;
}

/**
 * Retorna um Receituário B2
 * @return \Source\Models\Receituario
 */
function B2(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Psicotrópicos anorexígenos";
    $receituario->notificacaoDeReceita = true;
    $receituario->tipoDeReceita = "Notificação de Receita B";
    $receituario->corDaReceita = "#C2E8F9";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = true;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Quantidade para <strong>3 (três)</strong> meses de tratamento";
    $receituario->diasMaxTratamento = 90;
    $receituario->diasMaxTratamentoSibutramina = 180;
    $receituario->substanciasPorPrescricao = 1;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = true;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    
    return $receituario;
}

/**
 * Retorna um Receituário C1
 * @return \Source\Models\Receituario
 */
function C1(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Outras substâncias sujeitas a controle especial";
    $receituario->notificacaoDeReceita = false;
    $receituario->tipoDeReceita = "Receita de Controle Especial";
    $receituario->corDaReceita = "#FFFFFF";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Injetável: 18 ampolas. Outras formas farmacêuticas: Quantidade para 6 (seis) meses de tratamento. Anticonvulsivantes ou antiparkinsonianos: limitado até 6 (seis) meses de tratamento.";
    $receituario->diasMaxTratamento = 180;
    $receituario->diasMaxTratamentoAnticonvulsivantes = 180;
    $receituario->substanciasPorPrescricao = 3;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = true;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    $receituario->detalhes = "Deve ser prescrito em DUAS VIAS. Apresentar para VISA local em 72 horas quando emitida em outra unidade federativa";
    
    return $receituario;
}

/**
 * Retorna um Receituário C2
 * @return \Source\Models\Receituario
 */
function C2(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Retinóicos";
    $receituario->notificacaoDeReceita = true;
    $receituario->tipoDeReceita = "Receita Especial de Retinóides";
    $receituario->corDaReceita = "#FFFFFF";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = true;
    $receituario->limitePorPrescricao = "Quantidade para <strong>3 (três)</strong> meses de tratamento";
    $receituario->diasMaxTratamento = 90;
    $receituario->substanciasPorPrescricao = 1;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = false;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    
    return $receituario;
}

/**
 * Retorna um Receituário C3
 * @return \Source\Models\Receituario
 */
function C3(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Imunossupressores";
    $receituario->notificacaoDeReceita = true;
    $receituario->tipoDeReceita = "Notificação de Receita Especial para Talidomida (NRT) OU Lenalidomida (NRC3)";
    $receituario->corDaReceita = "#FFFFFF";
    $receituario->abrangencia = "estadual";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = true;
    $receituario->limitePorPrescricao = "<strong>Talidomida:</strong> Quantidade para <strong>3 (três)</strong> meses de tratamento. Para mulheres em idade fértil, a quantidade deve ser no 
    máximo para 2 (dois) meses de tratamento. <br><br><strong>Lenalidomida:</strong> 
    Prescrição de quantidade para 3 (três) ciclos de tratamento,
    não podendo ultrapassar o suficiente para 3 (três) meses de
    tratamento. Para mulheres com potencial de engravidar, prescrição de quantidade para 2
     (dois) ciclos de tratamento não podendo ultrapassar o suficiente para 2 (dois) meses de tratamento.<br> ";
    $receituario->diasMaxTratamento = 90;
    $receituario->substanciasPorPrescricao = 1;
    $receituario->validadeEmDias = 15;
    $receituario->emergencia = false;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;

    return $receituario;
}

/**
 * Retorna um Receituário C4
 * @return \Source\Models\Receituario
 */
function C4(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Anti-retrovirais";
    $receituario->notificacaoDeReceita = false;
    $receituario->tipoDeReceita = "Receita de Controle Especial";
    $receituario->detalhes = "Sujeitas a Receituário do Programa DST/AIDS ou Sujeitas a Controle Especial em 02 vias. A primeira via retida farmácia ou drogaria e segunda via, para o paciente.";
    $receituario->corDaReceita = "#FFFFFF";
    $receituario->abrangencia = "estadual";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Não há quantidade limite para prescrição.";
    $receituario->diasMaxTratamento = null;
    $receituario->substanciasPorPrescricao = 1;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = false;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    
    return $receituario;
}

/**
 * Retorna um Receituário C5
 * @return \Source\Models\Receituario
 */
function C5(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Anabolizantes";
    $receituario->notificacaoDeReceita = false;
    $receituario->tipoDeReceita = "Receita de Controle Especial";
    $receituario->corDaReceita = "#FFFFFF";
    $receituario->abrangencia = "nacional";
    $receituario->detalhes = "Dupla";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Injetável: 5 ampolas. Outras formas farmacêuticas: 60 dias de tratamento";
    $receituario->diasMaxTratamento = 60;
    $receituario->substanciasPorPrescricao = 3;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = false;
    $receituario->cpfDoPrescritor = true;
    $receituario->cid = true;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    $receituario->detalhes = "Deve ser prescrito em DUAS VIAS. Apresentar para VISA local em 72 horas quando emitida em outra unidade federativa";
    
    return $receituario;
}

/**
 * Retorna um Receituário D1
 * @return \Source\Models\Receituario
 */
function D1(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Precursores";
    $receituario->notificacaoDeReceita = false;
    $receituario->tipoDeReceita = "Receita Comum";
    $receituario->corDaReceita = "#FFFFFF";
    $receituario->abrangencia = "nacional";
    $receituario->detalhes = "Sem retenção";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Receita simples";
    $receituario->diasMaxTratamento = null;
    $receituario->substanciasPorPrescricao = null;
    $receituario->validadeEmDias = null;
    $receituario->emergencia = false;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    
    return $receituario;
}

/**
 * Retorna um Receituário D2
 * @return \Source\Models\Receituario
 */
function D2(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Polícia Federal";
    $receituario->notificacaoDeReceita = false;
    $receituario->tipoDeReceita = "Polícia Federal";
    $receituario->corDaReceita = "Polícia Federal";
    $receituario->abrangencia = "Polícia Federal";
    $receituario->detalhes = "Polícia Federal";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Polícia Federal";
    $receituario->diasMaxTratamento = null;
    $receituario->substanciasPorPrescricao = null;
    $receituario->validadeEmDias = null;
    $receituario->emergencia = false;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    
    return $receituario;
}

/**
 * Retorna um Receituário ATM
 * @return \Source\Models\Receituario
 */
function ATM(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "Antimicrobianos";
    $receituario->notificacaoDeReceita = false;
    $receituario->tipoDeReceita = "Receita Comum";
    $receituario->corDaReceita = "Branca";
    $receituario->abrangencia = "nacional";
    $receituario->detalhes = "Precisa conter o nome completo, idade e sexo do paciente. O farmacêutico pode preencher a idade e o sexo do pacinete, caso o prescritor não os tenha preenchido.";
    $receituario->dispensacao = "Dispensar apenas o necessário para o tratamento. Reter a segunda via e anotar nas duas vias a data, quantidade e o número do lote do medicamento dispensado e rubricar, atestando o atendimento no verso da receita.";
    $receituario->visitas = "É permitido adquirir o antimicrobiano de forma parcelada para cada 30 dias de tratamento (três encontros) ou para o período todo de tratamento de uma só vez, dispensando a quantidade necessária para os 90 dias.";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Não há quantidade limite para prescrição, nem de quantidade de medicamentos. A prescrição não pode conter substâncias da Portaria nº 344/1998.";
    $receituario->diasMaxTratamento = null;
    $receituario->substanciasPorPrescricao = null;
    $receituario->validadeEmDias = 10;
    $receituario->emergencia = false;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    
    return $receituario;
}

/**
 * Retorna um Receituário RCE
 * @return \Source\Models\Receituario
 */
function RCE(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "";
    $receituario->notificacaoDeReceita = false;
    $receituario->tipoDeReceita = "Receita de Controle Especial";
    $receituario->corDaReceita = "#FFFFFF";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "Injetável: 18 ampolas. Outras formas farmacêuticas: Quantidade para seis meses de tratamento";
    $receituario->diasMaxTratamento = 180;
    $receituario->diasMaxTratamentoAnticonvulsivantes = 180;
    $receituario->substanciasPorPrescricao = 3;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = true;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    $receituario->detalhes = "Apresentar para VISA local em 72 horas quando emitida em outra unidade federativa";
    
    return $receituario;
}

/**
 * Retorna um Receituário Simples
 * @return \Source\Models\Receituario
 */
function Simples(): \Source\Models\Receituario
{
    $receituario = new \Source\Models\Receituario();

    $receituario->classeSubstancia = "";
    $receituario->notificacaoDeReceita = false;
    $receituario->tipoDeReceita = "Receita Simples";
    $receituario->corDaReceita = "#FFFFFF";
    $receituario->abrangencia = "nacional";
    $receituario->responsabilidadePrescritor = false;
    $receituario->termoConsentimento = false;
    $receituario->limitePorPrescricao = "";
    $receituario->diasMaxTratamento = 60;
    $receituario->diasMaxTratamentoAnticonvulsivantes = 180;
    $receituario->substanciasPorPrescricao = 3;
    $receituario->validadeEmDias = 30;
    $receituario->emergencia = true;
    $receituario->cpfDoPrescritor = false;
    $receituario->cid = false;
    $receituario->carimbo = RECEITUARIO_CARIMBO;
    
    return $receituario;
}