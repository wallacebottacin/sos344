<?php

namespace Source\Core;
use Source\Core\Connect;

//A classe Model tem interage diretamente com o Banco de Dados (entra em contato com ele)

abstract class Model
{

    /** @var object|null */
    protected $data;

    /** @var \PDOException|null */
    protected $fail;

    /** @var Message|null */
    protected $message;

    /**
     * Ao construir um objeto que extenda o Modelo, automaticamente a propriedade $message será um novo objeto Message()
     */
    public function __construct()
    {
        $this->message = new Message();
    }

    /**
     * Manipula uma propriedade não acessível jogando ela para a camada de dados
     * Os dados irão ficar dentro da variável $data como um objeto do StdClass para serem manipulados
     * @param $name
     * @param $value
     */
    public function __set($name, $value)
    {
        if (empty($this->data)) {
            $this->data = new \stdClass();
        }

        $this->data->$name = $value;
    }

    /**
     * Verifica se existe o dado
     * @param $name
     * @return bool
     */
    public function __isset($name)
    {
        return isset($this->data->$name);
    }

    /**
     * Será executado sempre que tentar acessar uma propriedade que não existe ou está inacessível
     * @param $name
     * @return null
     */
    public function __get($name)
    {
        return ($this->data->$name ?? null);
    }

    /**
     * @return null|object
     */
    public function data(): ?object
    {
        return $this->data;
    }

    /**
     * @return \PDOException
     */
    public function fail(): ?\PDOException
    {
        return $this->fail;
    }

    /**
     * @return Message|null
     */
    public function message(): ?Message
    {
        return $this->message;
    }

    /**
     * @param string $entity
     * @param array $data
     * @return int|null
     */
    protected function create(string $entity, array $data): ?int
    {
        try {
            $columns = implode(", ", array_keys($data));
            $values = ":" . implode(", :", array_keys($data));

            $stmt = Connect::getInstance()->prepare("INSERT INTO {$entity} ({$columns}) VALUES ({$values})");
            $stmt->execute($this->filter($data));

            return Connect::getInstance()->lastInsertId();
        } catch (\PDOException $exception) {
            $this->fail = $exception;
            return null;
        }
    }

    /**
     * Deve ser utilizada em todos os casos, exceto quando a query tiver LIKE na busca
     * @param string $select
     * @param string|null $params
     * @return null|\PDOStatement
     */
    protected function read(string $select, string $params = null): ?\PDOStatement
    {
        try {
            $stmt = Connect::getInstance()->prepare($select);
            if ($params) {
                parse_str($params, $params);
                foreach ($params as $key => $value) {
                    $type = (is_numeric($value) ? \PDO::PARAM_INT : \PDO::PARAM_STR);
                    $stmt->bindValue(":{$key}", $value, $type);
                }

            }
            $stmt->execute();
            return $stmt;
        } catch (\PDOException $exception) {
            $this->fail = $exception;
            return null;
        }
    }

    /**
     * Read utilizdo para buscas com LIKE e % antes e depois do input
     * Se usar apenas a função read, ela vai dar erro mergindo o % com
     * os dois próximos caracteres.
     * @param string $select
     * @param string|null $params
     * @return null|\PDOStatement
     */
    protected function readForLikeSearch(string $select, string $params = null): ?\PDOStatement
    {
        try {
            $stmt = Connect::getInstance()->prepare($select);
            if ($params) {
                parse_str($params, $params);
                foreach ($params as $key => $value) {
                    $type = (is_numeric($value) ? \PDO::PARAM_INT : \PDO::PARAM_STR);
                    $stmt->bindValue(":{$key}", "%" . $value . "%", $type);
                }

            }
            $stmt->execute();
            return $stmt;
        } catch (\PDOException $exception) {
            $this->fail = $exception;
            return null;
        }
    }

    /**
     * @param string $entity
     * @param array $data
     * @param string $terms
     * @param string $params
     * @return int|null
     */
    protected function update(string $entity, array $data, string $terms, string $params): ?int
    {
        try {
            $dataSet = [];
            foreach ($data as $bind => $value) {
                $dataSet[] = "{$bind} = :{$bind}";
            }
            $dataSet = implode(", ", $dataSet);
            parse_str($params, $params);
            $stmt = Connect::getInstance()->prepare("UPDATE {$entity} SET {$dataSet} WHERE {$terms}");
            $stmt->execute($this->filter(array_merge($data, $params)));
            return ($stmt->rowCount() ?? 1);
        } catch (\PDOException $exception) {
            $this->fail = $exception;
            return null;
        }
    }


    /**
     * @param string $entity
     * @param string $terms
     * @param string $params
     * @return int|null
     */
    protected function delete(string $entity, string $terms, string $params): ?int
    {
        try {
            $stmt = Connect::getInstance()->prepare("DELETE FROM {$entity} WHERE {$terms}");
            parse_str($params, $params);
            $stmt->execute($params);
            return ($stmt->rowCount() ?? 1);
        } catch (\PDOException $exception) {
            $this->fail = $exception;
            return null;
        }
    }

    /**
     * @return array|null
     */
    protected function safe(): ?array
    {
        $safe = (array)$this->data; //Cria um array com os dados
        //Faz um loop for dentro do array deletando os campos que nao podem ser alterados
        foreach (static::$safe as $unset) { //Propriedade estática que pode estar em outra classe. Self seria da mesma classe
            unset($safe[$unset]); //Unset deleta chave e valor que nao podem ser alterados
            //Qualquer campo atribuido no $safe (Do UserModel) não vai poder ser manipuado pelo modelo
        }
        
        return $safe;
    }
    /**
     * Utilizado para filtar os campos antes de mandar para o banco de dados
     * @param array $data
     * @return array|null
     */
    private function filter(array $data): ?array
    {
        $filter = [];
        foreach ($data as $key => $value) {
            $filter[$key] = (is_null($value) ? null : filter_var($value, FILTER_SANITIZE_SPECIAL_CHARS));
        }
        return $filter;
    }

    /**
     * Verifica se todos os dados obrigatórios estão preenchidos
     * @return bool
     */
    protected function required(): bool
    {
        $data = (array)$this->data();

        //Verifica se todos os itens da propriedade $required da classe filha estão preenchidos
        foreach (static::$required as $field) {
            if (empty($data[$field])){
                return false;
            }
        }
        return true;
    }

}