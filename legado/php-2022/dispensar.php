<?php

require __DIR__ . "/source/autoload.php"; 
// Verifica se tem dados submetidos pelo método POST

session();

if (isset($_POST["submit"])) {
    // // Se conecta com a base de dados e com as funções

    // Capta dos dados submetidos e faz verificação de segurança
    $dados = filter_input_array(INPUT_POST, FILTER_SANITIZE_SPECIAL_CHARS);

    /**
     * Cria os objetos que serão usados para as buscas
     */
    $generico = new \Source\Models\Controlado();
    $comercial = new \Source\Models\Comercial();

    /**
     * Imprime o header da página
     */
    require __DIR__ . "/header.php";

    function echoCheck($label, $cor, $titulo, $pergunta)
    {
        $uniqueCheck = random_int(1, 9999);
        echo "<div class='container'>
                <div class='container mb-3 mt-3 rounded shadow-sm bg-body' style='background-color: #FFFFFF;'>
                <div class='row pb-0'>
                    <div class='col-1 rounded' style='width:40px; background-color:{$cor}'>
                        <div class='d-flex align-self-center justify-content-center'>
                            <img src='" . CONF_URL_BASE . "/source/img/receituario_{$label}.png' width='30'>
                        </div>
                    </div>
                    <div class='col d-flex align-self-center'>
                        <div>
                        <p class='fw-light mt-2 mb-1 fs-5' style='color: #303030;'>{$titulo}</p>
                        <p class='fw-light mt-0 mb-2' style='color: #A3A8AC; font-size: 12px;'>{$pergunta}</p>
                        </div>
                    </div>
                    <div class='col-1 rounded d-flex justify-content-center' style='width:100px; background-color: #F7F7F9'>
                        <div class='d-flex align-self-center'>
                            <div class='round'>
                                <input type='checkbox' id='checkbox". $uniqueCheck . "' />
                                <label for='checkbox". $uniqueCheck . "'></label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            </div>";
    }

    if (!isset($dados['comercial_id'])){
        $medicamento = stringSanitize($dados['med_id']);
        $apresentacao = $generico->load($medicamento);

        echo "<style>

                .round {
                    position: relative;
                }
                
                .round label {
                    background-color: #DBDCDE;
                    border: 1px solid #ccc;
                    border-radius: 50%;
                    cursor: pointer;
                    height: 28px;
                    left: -7px;
                    position: absolute;
                    top: -6px;
                    width: 28px;
                    content: '';
                }
                
                .round label:after {
                    border: 2px solid #fff;
                    border-top: none;
                    border-right: none;
                    content: '';
                    height: 6px;
                    left: 7px;
                    opacity: 0;
                    position: absolute;
                    top: 8px;
                    transform: rotate(-45deg);
                    width: 12px;
                }
                
                .round input[type='checkbox'] {
                    visibility: hidden;
                }
                
                .round input[type='checkbox']:checked + label {
                    background-color: #66bb6a;
                    border-color: #66bb6a;
                }
                
                .round input[type='checkbox']:checked + label:after {
                    opacity: 1;
                }
        
            </style>";


        if ($apresentacao[0]->data()->lista === "A1"){
            $receituario = A1();
        } elseif ($apresentacao[0]->data()->lista === "A2") {
            $receituario = A2();
        } elseif ($apresentacao[0]->data()->lista === "A3") {
            $receituario = A3();
        } elseif ($apresentacao[0]->data()->lista === "B1") {
            $receituario = B1();
        } elseif ($apresentacao[0]->data()->lista === "B2") {
            $receituario = B2();
        } elseif ($apresentacao[0]->data()->lista === "C1") {
            $receituario = C1();
        } elseif ($apresentacao[0]->data()->lista === "C2") {
            $receituario = C2();
        } elseif ($apresentacao[0]->data()->lista === "C3") {
            $receituario = C3();
        } elseif ($apresentacao[0]->data()->lista === "C4") {
            $receituario = C4();
        } elseif ($apresentacao[0]->data()->lista === "C5") {
            $receituario = C5();
        } elseif ($apresentacao[0]->data()->lista === "D1") {
            $receituario = D1();
        } elseif ($apresentacao[0]->data()->lista === "D2") {
            $receituario = D2();
        } else {
            echo "Erro de identificação";
        }

        echo "<div class='container'>
                <p class='fs-2 text-center' style='color: #A3A8AC;'>CHECKLIST DA DISPENSAÇÃO</p>
                <div class='container'>
                    <p class='fw-light text-center' style='color: #A3A8AC; font-size: 12px;'>Você está iniciando a dispensação seguindo as regras para princípio ativo de acordo com a Portaria SVS/MS n. 344/98. É possível que existam exceções para apresentações deste princípio ativo disponíveis no mercado. Este é um aplicativo com finalidade educacional e não substitui as exigências legais e sanitárias.</p>
                </div>
                <div class='container'>
                    <div class='container'>
                        <div class='row align-items-center'>
                            <div class='col-1' style='width:40px;'>
                                <div class='d-flex align-self-center justify-content-center'>
                                    <img src='" . CONF_URL_BASE . "/source/img/check_principio.png' width='50'>
                                </div>
                            </div>
                            <div class='col'>
                                <p class='fw-light fs-6 mt-0 mb-0 ms-1' style='color: #A3A8AC;'>Princípio ativo</p>
                                <p class='fw-bold fs-4 mb-0 mt-0 ms-1' style='color: #737373;'>{$apresentacao[0]->data()->nome_med}</p>
                                <p class='fw-light mt-0 mb-2 ms-1' style='color: #A3A8AC; font-size: 12px;'>{$receituario->classeSubstancia}</p>
                            </div>
                        </div>
                    </div>
                </div>
        </div>";

        echo "<div class='container'>
                <div class='container mb-3 mt-3 rounded shadow-sm bg-body' style='background-color: {$receituario->corDaReceita};'>
                <div class='row pb-0'>
                    <div class='col-1 rounded' style='width:40px; background-color: {$receituario->corDaReceita}'>
                        <div class='d-flex align-self-center justify-content-center'>
                            <div class='d-flex mt-1 align-self-center justify-content-center'>
                                    <img src='" . CONF_URL_BASE . "/source/img/check_lista.png' width='50'>
                            </div>
                        </div>
                    </div>
                    <div class='col d-flex align-self-center rounded' style='background-color: {$receituario->corDaReceita}'>
                        <div>
                        <p class='fw-light mt-1 mb-0' style='color: #A3A8AC; font-size: 12px;'>Lista</p>
                        <p class='fw-bold fs-3 mb-1 mt-0' style='color: #737373;'>{$apresentacao[0]->data()->lista}</p>
                        </div>
                    </div>
                </div>
            </div>
            </div>";

        if ($receituario->notificacaoDeReceita === true) {
            echoCheck("obrigatorio", "#fc036f", "{$receituario->tipoDeReceita}", "O medicamento foi prescrito corretamente de acordo com a Notificação de Receita");
        } else {
            echoCheck("obrigatorio", "#fc036f", "{$receituario->tipoDeReceita}", "O medicamento foi prescrito corretamente no receituário");
        }

        echoCheck("obrigatorio", "#fc036f", "Está dentro da validade de {$receituario->validadeEmDias} dias", "A prescrição está dentro da validade de {$receituario->validadeEmDias} dias");
        echoCheck("obrigatorio", "#fc036f", "Não ultrapassa o limite de tratamento", "{$receituario->limitePorPrescricao}");
        echoCheck("obrigatorio", "#fc036f", "Abrangência {$receituario->abrangencia}", "A prescrição tem validade {$receituario->abrangencia}");

        if ($receituario->diasMaxTratamento !== null) {
            if ($apresentacao[0]->data()->nome_med === "SIBUTRAMINA") {
                echoCheck("obrigatorio", "#fc036f", "Máximo de {$receituario->diasMaxTratamentoSibutramina} dias de tratamento - SIBUTRAMINA", "Apenas para sibutramina, o tratamento pode ser de até {$receituario->diasMaxTratamentoSibutramina} dias");
            } else {
                echoCheck("obrigatorio", "#fc036f", "Máximo de {$receituario->diasMaxTratamento} dias de tratamento", "Não ultrapassa {$receituario->diasMaxTratamento} dias de tratamento prescrito");
            }
        }

        
        echoCheck("obrigatorio", "#fc036f", "Não tem mais que {$receituario->substanciasPorPrescricao} substância(s) por prescrição", "A prescrição não pode conter mais do que {$receituario->substanciasPorPrescricao} item(ns) e não contém antibióticos");

        if ($receituario->responsabilidadePrescritor === true) {
            echoCheck("obrigatorio", "#fc036f", "Termo de responsabilidade do prescritor", "Existe um termo de responsabilidade do prescritor de acordo com a RDC 50/2014");
        }

        if ($receituario->cpfDoPrescritor === true) {
            echoCheck("obrigatorio", "#fc036f", "CPF do Prescritor", "Apresenta o CPF do prescritor");
        }

        if ($receituario->termoConsentimento === true) {
            echoCheck("obrigatorio", "#fc036f", "Termo de Consentimento Pós-informação", "Termo de Consentimento Pós-informação foi preenchido");
        }

        if ($receituario->cid === true) {
            echoCheck("obrigatorio", "#fc036f", "Contem CID", "A prescrição contém o CID");
        }

        if (!empty($receituario->detalhes)) {
            echoCheck("obrigatorio", "#fc036f", "Outros detalhes importantes", "{$receituario->detalhes}");
        }

        if ($receituario->emergencia === true) {
            echoCheck("outros", "#AEAEAE", "Prescrição de emergência - SIM", "É possível atender uma prescrição de emergência");
        } else {
            echoCheck("outros", "#AEAEAE", "Prescrição de emergência - NÃO", "Não contemplado para prescrições de emergência");
        }

        echoCheck("outros", "#AEAEAE", "Carimbo do prescritor", "{$receituario->carimbo}");

    } else {
        $medicamento = stringSanitize($dados['comercial_id']);
        $apresentacao = $comercial->load($medicamento);
        $principioAtivo = $generico->findAllBySimilarName($apresentacao[0]->data()->nome_med);

                echo "<style>

                .round {
                    position: relative;
                }
                
                .round label {
                    background-color: #DBDCDE;
                    border: 1px solid #ccc;
                    border-radius: 50%;
                    cursor: pointer;
                    height: 28px;
                    left: -7px;
                    position: absolute;
                    top: -6px;
                    width: 28px;
                    content: '';
                }
                
                .round label:after {
                    border: 2px solid #fff;
                    border-top: none;
                    border-right: none;
                    content: '';
                    height: 6px;
                    left: 7px;
                    opacity: 0;
                    position: absolute;
                    top: 8px;
                    transform: rotate(-45deg);
                    width: 12px;
                }
                
                .round input[type='checkbox'] {
                    visibility: hidden;
                }
                
                .round input[type='checkbox']:checked + label {
                    background-color: #66bb6a;
                    border-color: #66bb6a;
                }
                
                .round input[type='checkbox']:checked + label:after {
                    opacity: 1;
                }
        
            </style>";


        if (empty($apresentacao[0]->data()->lista_ajustada)) {
            if ($principioAtivo[0]->data()->lista === "A1"){
                $receituario = A1();
            } elseif ($principioAtivo[0]->data()->lista === "A2") {
                $receituario = A2();
            } elseif ($principioAtivo[0]->data()->lista === "A3") {
                $receituario = A3();
            } elseif ($principioAtivo[0]->data()->lista === "B1") {
                $receituario = B1();
            } elseif ($principioAtivo[0]->data()->lista === "B2") {
                $receituario = B2();
            } elseif ($principioAtivo[0]->data()->lista === "C1") {
                $receituario = C1();
            } elseif ($principioAtivo[0]->data()->lista === "C2") {
                $receituario = C2();
            } elseif ($principioAtivo[0]->data()->lista === "C3") {
                $receituario = C3();
            } elseif ($principioAtivo[0]->data()->lista === "C4") {
                $receituario = C4();
            } elseif ($principioAtivo[0]->data()->lista === "C5") {
                $receituario = C5();
            } elseif ($principioAtivo[0]->data()->lista === "D1") {
                $receituario = D1();
            } elseif ($principioAtivo[0]->data()->lista === "D2") {
                $receituario = D2();
            } else {
                echo "Erro de identificação";
            }
        } elseif ($apresentacao[0]->data()->lista_ajustada === "RCE") {
            $receituario = RCE();
        } elseif ($apresentacao[0]->data()->lista_ajustada === "A3") {
            $receituario = A3();
        } elseif ($apresentacao[0]->data()->lista_ajustada === "SIMPLES") {
            $receituario = Simples();
        } elseif ($apresentacao[0]->data()->lista_ajustada === "SIMPLES2") {
            $receituario = Simples();
        } else {
            echo "Erro de identificação";
        }

        echo "<div class='container'>
                <p class='fs-2 text-center' style='color: #A3A8AC;'>CHECKLIST DA DISPENSAÇÃO</p>
                <div class='container'>
                    <p class='fw-light text-center' style='color: #A3A8AC; font-size: 12px;'>Você está iniciando a dispensação seguindo as regras uma apresentação comercial de acordo com a Portaria SVS/MS n. 344/98. É possível que essas regras não se apliquem para outras apresentações deste mesmo princípio ativo disponíveis no mercado. Este é um aplicativo com finalidade educacional e não substitui as exigências legais e sanitárias.</p>
                </div>
                <div class='container'>
                    <div class='container'>
                        <div class='row align-items-center'>
                            <div class='col-1' style='width:40px;'>
                                <div class='d-flex align-self-center justify-content-center'>
                                    <img src='" . CONF_URL_BASE . "/source/img/check_principio.png' width='50'>
                                </div>
                            </div>
                            <div class='col'>
                                <p class='fw-light fs-6 mt-0 mb-0 ms-1' style='color: #A3A8AC;'>Princípio ativo</p>
                                <p class='fw-bold fs-4 mb-0 mt-0 ms-1' style='color: #737373;'>{$apresentacao[0]->data()->nome_med}</p>";

                            if (empty($receituario->classeSubstancia)) {
                                echo "<p class='fw-light mt-0 mb-0 ms-1' style='color: #A3A8AC; font-size: 12px;'>{$apresentacao[0]->data()->classe_anvisa}</p>";
                            } else {
                                echo "<p class='fw-light mt-0 mb-0 ms-1' style='color: #A3A8AC; font-size: 12px;'>{$receituario->classeSubstancia}</p>";
                            }

                    echo "</div>
                        </div>
                        <div class='row align-items-center'>
                            <div class='col-1' style='width:40px;'>
                                    <div class='d-flex align-self-center justify-content-center'>
                                        <img src='" . CONF_URL_BASE . "/source/img/check_brand.png' width='50'>
                                    </div>
                            </div>
                            <div class='col'>
                                <p class='fw-light fs-6 mt-3 mb-0 ms-1' style='color: #A3A8AC;'>Apresentação comercial</p>";

                                if ($apresentacao[0]->data()->nome_comercial === "M3D_G3N3R1C0") {
                                    echo "<p class='fw-bold fs-4 mb-0 mt-0 ms-1' style='color: #737373;'>MEDICAMENTO GENÉRICO</p>";
                                } else {
                                    echo "<p class='fw-bold fs-3 mb-0 mt-0 ms-1' style='color: #737373; display: inline;'>{$apresentacao[0]->data()->nome_comercial}</p>
                                    <p class='fw-light mt-0 mb-0 ms-1' style='color: #A3A8AC; font-size: 12px; display: inline;'>({$apresentacao[0]->data()->tipo_produto})</p>";
                                }

                            echo "<p class='fw-light mt-0 mb-0 ms-1' style='color: #A3A8AC; font-size: 12px;'>{$apresentacao[0]->data()->apresentacao}</p>
                            </div>
                        </div>
                        <div class='row align-items-center'>
                            <div class='col-1' style='width:40px;'>
                                <div class='d-flex align-self-center justify-content-center'>
                                    <img src='" . CONF_URL_BASE . "/source/img/check_industry.png' width='50'>
                                </div>
                            </div>
                            <div class='col rounded-pill'>
                                <p class='fw-light fs-6 mt-3 mb-0 ms-1' style='color: #A3A8AC;'>Laboratório</p>
                                <p class='fw-lighter fs-6 mb-3 mt-0 ms-1' style='color: #737373;'>{$apresentacao[0]->data()->laboratorio}</p>
                            </div>
                        </div>
                    </div>
                </div>
        </div>";

        echo "<div class='container'>
                <div class='container mb-3 mt-3 rounded shadow-sm bg-body' style='background-color: {$receituario->corDaReceita};'>
                <div class='row pb-0'>
                    <div class='col-1 rounded' style='width:40px; background-color: {$receituario->corDaReceita}'>
                        <div class='d-flex align-self-center justify-content-center'>
                            <div class='d-flex mt-1 align-self-center justify-content-center'>
                                    <img src='" . CONF_URL_BASE . "/source/img/check_lista.png' width='50'>
                            </div>
                        </div>
                    </div>
                    <div class='col d-flex align-self-center rounded' style='background-color: {$receituario->corDaReceita}'>
                        <div>
                        <p class='fw-light mt-1 mb-0' style='color: #A3A8AC; font-size: 12px;'>Lista</p>";

                        if (!empty($apresentacao[0]->data()->lista_ajustada)) {
                            echo "<p class='fw-light fs-6 mb-0 mt-0 ms-0 text-decoration-line-through' style='color: #737373; display: inline;'>{$principioAtivo[0]->data()->lista} <svg xmlns='http://www.w3.org/2000/svg' width='35' height='35' fill='currentColor' class='bi bi-arrow-right-short' viewBox='0 0 16 16'>
                            <path fill-rule='evenodd' d='M4 8a.5.5 0 0 1 .5-.5h5.793L8.146 5.354a.5.5 0 1 1 .708-.708l3 3a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708-.708L10.293 8.5H4.5A.5.5 0 0 1 4 8z'/>
                          </svg></p>";
                            if ($apresentacao[0]->data()->lista_ajustada === "SIMPLES2" OR $apresentacao[0]->data()->lista_ajustada === "SIMPLES"){
                                echo "<p class='fw-bold fs-4 mb-0 mt-0 ms-0' style='color: #737373; display: inline;'>SIMPLES</p>";
                            } else {
                                echo "<p class='fw-bold fs-4 mb-0 mt-0 ms-0' style='color: #737373; display: inline;'>{$apresentacao[0]->data()->lista_ajustada}</p>";
                            }
                            
                        } else {
                            echo "<p class='fw-bold fs-3 mb-1 mt-0 ms-0' style='color: #737373;'>{$principioAtivo[0]->data()->lista}</p>";
                        }

                echo "</div>
                    </div>
                </div>
            </div>
            </div>";

        if (!empty($apresentacao[0]->data()->comentarios_lista_ajustada)){
            echo "<div class='container'>
                    <div class='container mb-3 mt-3 rounded shadow-sm bg-body''>
                    <div class='row pb-0'>
                        <div class='col-1 rounded' style='width:40px; background-color:#000000'>
                            <div class='d-flex align-self-center justify-content-center'>
                                <img src='" . CONF_URL_BASE . "/source/img/receituario_alerta.png' width='30'>
                            </div>
                        </div>
                        <div class='col d-flex align-self-center'>
                            <div>
                            <p class='fw-light mt-2 mb-1 fs-5' style='color: #6e0101;'>Atenção!</span>
                            <p cclass='fw-light mt-0 mb-2' style='color: #6e0101; font-size: 12px;'>{$apresentacao[0]->data()->comentarios_lista_ajustada}</span>
                            </div>
                        </div>
                        <div class='col-1 rounded d-flex justify-content-center' style='width:100px; background-color: #F7F7F9'>
                            <div class='d-flex align-self-center'>
                                <div class='round'>
                                    <input type='checkbox' id='checkboxalert' />
                                    <label for='checkboxalert'></label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                </div>";
        }


        if ($receituario->notificacaoDeReceita === true) {
            echoCheck("obrigatorio", "#fc036f", "{$receituario->tipoDeReceita}", "O medicamento foi prescrito corretamente de acordo com a Notificação de Receita");
        } else {
            echoCheck("obrigatorio", "#fc036f", "{$receituario->tipoDeReceita}", "O medicamento foi prescrito corretamente no receituário");
        }

        echoCheck("obrigatorio", "#fc036f", "Está dentro da validade de {$receituario->validadeEmDias} dias", "A prescrição está dentro da validade de {$receituario->validadeEmDias} dias");
        echoCheck("obrigatorio", "#fc036f", "Não ultrapassa o limite de tratamento", "{$receituario->limitePorPrescricao}");
        echoCheck("obrigatorio", "#fc036f", "Abrangência {$receituario->abrangencia}", "A prescrição tem validade {$receituario->abrangencia}");

        if ($receituario->diasMaxTratamento !== null) {
            if ($principioAtivo[0]->data()->nome_med === "SIBUTRAMINA") {
                echoCheck("obrigatorio", "#fc036f", "Máximo de {$receituario->diasMaxTratamentoSibutramina} dias de tratamento - SIBUTRAMINA", "Apenas para sibutramina, o tratamento pode ser de até {$receituario->diasMaxTratamentoSibutramina} dias");
            } else {
                echoCheck("obrigatorio", "#fc036f", "Máximo de {$receituario->diasMaxTratamento} dias de tratamento", "Não ultrapassa {$receituario->diasMaxTratamento} dias de tratamento prescrito");
            }
        }
        
        echoCheck("obrigatorio", "#fc036f", "Não tem mais que {$receituario->substanciasPorPrescricao} substância(s) por prescrição", "A prescrição não pode conter mais do que {$receituario->substanciasPorPrescricao} item(ns) e não contém antibióticos");

        if ($receituario->responsabilidadePrescritor === true) {
            echoCheck("obrigatorio", "#fc036f", "Termo de responsabilidade do prescritor", "Existe um termo de responsabilidade do prescritor de acordo com a RDC 50/2014");
        }

        if ($receituario->cpfDoPrescritor === true) {
            echoCheck("obrigatorio", "#fc036f", "CPF do Prescritor", "Apresenta o CPF do prescritor");
        }

        if ($receituario->termoConsentimento === true) {
            echoCheck("obrigatorio", "#fc036f", "Termo de Consentimento Pós-informação", "Termo de Consentimento Pós-informação foi preenchido");
        }

        if ($receituario->cid === true) {
            echoCheck("obrigatorio", "#fc036f", "Contem CID", "A prescrição contém o CID");
        }
        
        if (!empty($receituario->detalhes)) {
            echoCheck("obrigatorio", "#fc036f", "Outros detalhes importantes", "{$receituario->detalhes}");
        }

        if ($receituario->emergencia === true) {
            echoCheck("outros", "#AEAEAE", "Prescrição de emergência - SIM", "É possível atender uma prescrição de emergência");
        } else {
            echoCheck("outros", "#AEAEAE", "Prescrição de emergência - NÃO", "Não contemplado para prescrições de emergência");
        }

        echoCheck("outros", "#AEAEAE", "Carimbo do prescritor", "{$receituario->carimbo}");

    }

    /**
     * Imprime o footer da página
     */
    require __DIR__ . "/footer.php";

} else {

    // Redireciona para a página abaixo se não encontrar o método POST
    header("Location:" . CONF_URL_BASE . "/index.php");

}