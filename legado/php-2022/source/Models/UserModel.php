<?php

namespace Source\Models;
use \Source\Core\Model;

/**
 * Class UserModel
 * @package Source\Models
 */
class UserModel extends Model
{
    /**
     * Propriedade: String que contém o nome da tabela na base de dados que o Model vai interagir
     * @var string $entity 
     */
    protected static $entity = "users";

    /**
     * Propriedade: Array contendo os campos da tabela da base de dados que são considerados obrigatórios
     * @var array $required\
     */
    protected static $required = ["first_name", "last_name", "email", "password"];

    /**
     * Propriedade: Array que contém os campos da tabela da base de dados que não podem ser mudados pelo código,
     * não podedendo usar os métodos de UPDATE ou CREATE
     * @var array $safe
     */
    protected static $safe = ["id", "created_at", "updated_at"];

    /**
     * Mótodo bootstrap da Classe UserModel
     * @param string $firstName
     * @param string $lastName
     * @param string $email
     * @param string $password
     * @param string|null $document
     * @return null|UserModel
     */
    public function bootstrap(
        string $firstName,
        string $lastName,
        string $email,
        string $password,
        string $document = null): ?UserModel
    {
        $this->first_name = $firstName;
        $this->last_name = $lastName;
        $this->email = $email;
        $this->password = $password;
        $this->document = $document;
        return $this;
    }

    /**
     * Método de busca em geral
     * @param string $terms
     * @param string $params
     * @param string $columns
     * @return null|UserModel
     */
    public function find(string $terms, string $params, string $columns = "*"): ?UserModel
    {
        $find = $this->read("SELECT {$columns} FROM " . self::$entity . " WHERE {$terms}", $params);
        if ($this->fail() || !$find->rowCount()) {
            return null;
        }
        return $find->fetchObject(__CLASS__);
    }

    /**
     * Método que busca um usuário pelo ID
     * @param int $id
     * @param string $columns
     * @return null|UserModel
     */
    public function findById(int $id, string $columns = "*"): ?UserModel
    {
        return $this->find("id = :id", "id={$id}", $columns);
    }

    /**
     * Método que busca um usuário pelo e-mail
     * @param $email
     * @param string $columns
     * @return null|UserModel
     */
    public function findByEmail($email, string $columns = "*"): ?UserModel
    {
        return $this->find("email = :email", "email={$email}", $columns);
    }

    /**
     * @param int $limit
     * @param int $offset
     * @param string $columns
     * @return array|null
     */
    public function all(int $limit = 30, int $offset = 0, string $columns = "*"): ?array
    {
        $all = $this->read("SELECT {$columns} FROM " . self::$entity . " LIMIT :l OFFSET :o", "l={$limit}&o={$offset}");
        if ($this->fail() || !$all->rowCount()) {
            return null;
        }
        return $all->fetchAll(\PDO::FETCH_CLASS, __CLASS__);
    }

    /**
     * @return null|UserModel
     */
    public function save(): ?UserModel
    {
        if (!$this->required()) {
            return null;
        }

        /** User Update */
        if (!empty($this->id)) {
            $userId = $this->id;
            $email = $this->read("SELECT id FROM users WHERE email = :email AND id != :id",
                "email={$this->email}&id={$userId}");

            if ($email->rowCount()) {
                $this->message = "O e-mail informado já está cadastrado";
                return null;
            }

            $this->update(self::$entity, $this->safe(), "id = :id", "id={$userId}");
            if ($this->fail()) {
                $this->message = "Erro ao atualizar, verifique os dados";
            }
            $this->message = "Dados atualizados com sucesso";
        }

        /** User Create */
        if (empty($this->id)) {
            if ($this->findByEmail($this->email)) {
                $this->message = "O e-mail informado já está cadastrado";
                return null;
            }

            $userId = $this->create(self::$entity, $this->safe());
            if ($this->fail()) {
                $this->message = "Erro ao cadastrar, verifique os dados";
            }
            $this->message = "Cadastro realizado com sucesso";
        }

        $this->data = $this->read("SELECT * FROM users WHERE id = :id", "id={$userId}")->fetch();
        return $this;
    }

    /**
     * @return null|UserModel
     */
    public function destroy(): ?UserModel
    {
        if (!empty($this->id)) {
            $this->delete(self::$entity, "id = :id", "id={$this->id}");
        }

        if ($this->fail()) {
            $this->message = "Não foi possível remover o usuário";
            return null;
        }

        $this->message = "Usuário removido com sucesso";
        $this->data = null;
        return $this;
    }

}