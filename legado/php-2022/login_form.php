<div class="container-sm">
<form action="<? echo CONF_URL_BASE ?>/login.php" method="POST">
    <?= ($error ?? ""), csrf_input(); ?>
    <div class="mb-3">
        <label for="exampleInputEmail1" class="form-label">E-mail</label>
        <input type="email" class="form-control" id="exampleInputEmail1" aria-describedby="emailHelp" name="email" placeholder="E-mail">
        <div id="emailHelp" class="form-text">Nós não compartilhamos o seu e-mail com ninguém.</div>
    </div>
    <div class="mb-3">
        <label for="exampleInputPassword1" class="form-label">Senha</label>
        <input type="password" class="form-control" id="exampleInputPassword1" name="password" placeholder="Senha">
    </div>
    <button type="submit" class="btn btn-primary" name="submit">Entrar</button>
</form>
</div>