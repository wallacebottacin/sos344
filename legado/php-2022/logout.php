<?php

require __DIR__ . "/source/autoload.php";

session()->destroy();

header("Location:" . CONF_URL_BASE . "/login.php");