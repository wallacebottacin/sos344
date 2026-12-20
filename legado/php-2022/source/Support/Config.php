<?php

/**
 * DATABASE
 */
define("CONF_DB_HOST", getenv("SOS344_DB_HOST") ?: "localhost:3306");
define("CONF_DB_USER", getenv("SOS344_DB_USER") ?: "");
define("CONF_DB_PASS", getenv("SOS344_DB_PASS") ?: "");  // credenciais removidas na publicação
define("CONF_DB_NAME", getenv("SOS344_DB_NAME") ?: "sos344");


/**
 * PROJECT URLS
 */
define("CONF_URL_BASE", "http://localhost:8000");
define("CONF_URL_ADMIN", CONF_URL_BASE . "/admin");
define("CONF_ERROR", CONF_URL_BASE . "/404");


/**
 * DATES
 */
define("CONF_DATE_BR", "d/m/Y H:i:s");
define("CONF_DATE_APP", "Y-m-d H:i:s");


/**
 * SESSIONS
 */
define("CONF_SES_PATH", __DIR__ . "/storage/sessions/");


/**
 * PASSWORD
 */
define("CONF_PASSWD_MIN_LEN", 8);
define("CONF_PASSWD_MAX_LEN", 40);
define("CONF_PASSWD_ALGO", PASSWORD_DEFAULT);
define("CONF_PASSWD_OPTION", ["cost" => 10]);


/**
 * MESSAGE
 */
define("CONF_MESSAGE_CLASS", "alert alert-");
define("CONF_MESSAGE_INFO", "info");
define("CONF_MESSAGE_SUCCESS", "success");
define("CONF_MESSAGE_WARNING", "warning");
define("CONF_MESSAGE_ERROR", "danger");


/**
 * RECEITUÁRIO  
 */
define("RECEITUARIO_CARIMBO", "O carimbo não é obrigatório na receita de controle especial e na Notificação de Receita quando os dados do prescritor estão impressos no cabeçalho da receita ou no campo do emitente. Para os profissionais que pertencem a uma instituição ou hospital, é necessário identificar sua assinatura manualmente (desde que legível) ou com carimbo, devendo constar também a inscrição no respectivo conselho profissional.");
