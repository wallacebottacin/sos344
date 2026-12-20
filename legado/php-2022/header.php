<!DOCTYPE html>
<html lang="pt">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-1BmE4kWBq78iYhFldvKuhfTAU6auU8tT94WrHftjDbrCEXSU1oBoqyl2QvZ6jIW3" crossorigin="anonymous">
    <title>SOS344 - Supervisão Clínica</title>
    <link rel="icon" type="image/x-icon" href="<?= CONF_URL_BASE . "/source/img/favicon.ico" ?>">
    <link rel="shortcut icon" href="<?= CONF_URL_BASE . "/source/img/favicon.ico" ?>" type="image/x-icon">

    <!-- Global site tag (gtag.js) - Google Analytics -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-LZ8B5RJ6Q6"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());

      gtag('config', 'G-LZ8B5RJ6Q6');
    </script>

</head>
<body style="background-color: #F7F7F7;">
<nav class="navbar navbar-expand-lg navbar-light bg-light shadow-sm mb-3 sticky-top">
  <div class="container-fluid">
    <a class="navbar-brand" href="<?= CONF_URL_BASE . "/index.php" ?>"><img src="<?= CONF_URL_BASE . "/source/img/logosc.png" ?>" alt="" width="150" class="d-inline-block align-text-top"></a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavAltMarkup" aria-controls="navbarNavAltMarkup" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navbarNavAltMarkup">
      <div class="navbar-nav">
        <?php

        if (session()->has("id")) {
          echo "<a class='fw-normal nav-link' aria-current='page' href='#'>Olá, <strong>{$_SESSION['first_name']}</strong>!</a>";
        }

        ?>
        <a class="fw-normal nav-link" aria-current="page" href="<?= CONF_URL_BASE . "/index.php" ?>">Início</a>

        <?php

        $caminho = CONF_URL_BASE;
        if (!session()->has("id")) {
          echo "<a class='fw-normal nav-link' href='{$caminho}/login.php'>Entrar</a>";
        }

        ?>

        
        <a class="fw-normal nav-link" href="https://supervisaoclinica.com.br/contato">Contato</a>
        <a class="fw-normal nav-link" href="https://supervisaoclinica.com.br">Site</a>
        <?php

        $caminho = CONF_URL_BASE;

        if (session()->has("id")) {
          echo "<a class='fw-normal nav-link' aria-current='page' href='{$caminho}/logout.php'>Sair</a>";
        }

        ?>
      </div>
    </div>
  </div>
</nav>
    <div class="container-fluid">
        <br>
