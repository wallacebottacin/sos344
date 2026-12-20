<?php

namespace Source\Core;

/**
 * Class Session
 * @package Source\Core
 */
class Session
{
    /**
     * Session constructor.
     */
    public function __construct()
    {
        if(!session_id()) {
            session_save_path(CONF_SES_PATH);
            session_start();
        }
    }


    /**
     * @param $name
     * @return null|mixed
     */
    public function __get($name)
    {
        if (!empty($_SESSION[$name])){
            return $_SESSION[$name];
        }
        return null;
        
    }
    

    /**
     * Método mágico que é chamado quando "isset()" ou "empty()" verifica a propriedade de classe 
     * inexistente ou inacessível. Ele retorna "Não existe a propriedade 'X'" e irá retornar "false"
     * @param $name
     * @return bool
     */
    public function __isset($name): bool
    {
        return $this->has($name);
    }


    /**
     * @return null|object
     */
    public function all(): ?object
    {
        return (object)$_SESSION;
    }


    /**
     * @param string $key
     * @param mixed $value
     * @return Session
     */
    public function set(string $key, $value): Session
    {
        $_SESSION[$key] = (is_array($value) ? (object)$value : $value);
        return $this;
    }


    /**
     * @param string $key
     * @return Session
     */
    public function unset(string $key): Session
    {
        unset($_SESSION[$key]);
        return $this;
    }


    /**
     * @param string $key
     * @return bool
     */
    public function has(string $key): bool
    {
        return isset($_SESSION[$key]);
    }


    /**
     * Regenera o ID da sessão sem perder os dados dela (necessário para aumentar a segurança em algumas situações)
     * Além disso, ele deleta o outro arquivo de sessão que não vai ser mais usado
     * @return Session
     */
    public function regenerate(): Session
    {
        session_regenerate_id(true);
        return $this;
    }


    /**
     * Função que destroi a sessão, por exemplo, no logoff
     * @return Session
     */
    public function destroy(): Session
    {
        session_destroy();
        return $this;
    }

    /**
     * CSRF Token
     */
    public function csrf(): void
    {
        //Gera um CSRF Token de 20 bytes
        $_SESSION['csrf_token'] = base64_encode(random_bytes(20));
    }

}