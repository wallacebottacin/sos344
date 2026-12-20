<div class="container-sm">
    <form name="post" action="<? echo CONF_URL_BASE ?>/signup.php" method="post" enctype="multipart/form-data" autocomplete="off">
        <?= ($error ?? ""), csrf_input(); ?>
        <div class="mb-3">
            <input type="text" required class="form-control" name="first_name" value="<?= ($data->first_name ?? ""); ?>" placeholder="Primeiro nome:"/>
        </div>
        <div class="mb-3">
            <input type="text" required class="form-control" name="last_name" value="<?= ($data->last_name ?? ""); ?>" placeholder="Sobrenome:"/>
        </div>
        <div class="mb-3">
            <input type="email" required class="form-control" name="email" value="<?= ($data->email ?? ""); ?>" placeholder="E-mail:"/>
        </div>
        <div class="mb-3">
            <input type="password" required class="form-control" name="password" value="<?= ($data->password ?? ""); ?>" placeholder="Senha:"/>
        </div>
        <div class="mb-3 d-flex justify-content-center">
            <button class="btn btn-info">Cadastre-se</button>
        </div>
    </form>
</div>