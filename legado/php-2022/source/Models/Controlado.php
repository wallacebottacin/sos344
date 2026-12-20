<?php

namespace Source\Models;
use \Source\Core\Model;


/**
 * Class Controlado
 * A classe Controlado tem as regras de negócio, mas não interage diretamente com o Banco de Dados
 * @package Source\Models
 */
class Controlado extends Model
{

    /**
     * Propriedade: String que contém o nome da tabela na base de dados que o Model vai interagir
     * @var string $entity 
     */
    protected static $entity = "med_generico";

    /**
     * Propriedade: Array contendo os campos da tabela da base de dados que são considerados obrigatórios
     * @var array $required\
     */
    protected static $required = ["nome_med", "lista"];

    /**
     * Propriedade: Array que contém os campos da tabela da base de dados que não podem ser mudados pelo código,
     * não podedendo usar os métodos de UPDATE ou CREATE
     * @var array $safe
     */
    protected static $safe = ["med_id"];

    /**
     * Construe os dados necessários para cadastrar um controlado
     * @param string $nome_med
     * @param string $lista
     * @return null|Controlado
     */
    public function bootstrap(string $nome_med, string $lista): ?Controlado
    {
        $this->nome_med = $nome_med;
        $this->lista = $lista;

        return $this;
    }

    /**
     * Para buscar o controlado pelo id de forma específica
     * @param int $med_id
     * @param string $columns
     * @return array|null
     */
    public function load(int $med_id, string $columns = "*"): ?array
    {
        $load = $this->read("SELECT {$columns} FROM " . self::$entity . " WHERE med_id = :med_id", "med_id={$med_id}");

        if ($this->fail() || !$load->rowCount()) {
            return null;
        }

        return $load->fetchAll(\PDO::FETCH_CLASS, __CLASS__);
    }

    /**
     * Procura o controlado pelo nome genérico de forma específica
     * @param string $controlado
     * @param string $columns
     * @return array|null
     */
    public function find($controlado, string $columns = "*"): ?array
    {
        $find = $this->read("SELECT {$columns} FROM " . self::$entity . " WHERE nome_med = :nome_med", "nome_med={$controlado}");

        if ($this->fail() || !$find->rowCount()) {
            $this->message = "Medicamento não encontrado com a grafia informada";
            return null;
        }

        return $find->fetchAll(\PDO::FETCH_CLASS, __CLASS__);
    }

    /**
     * Procura o produto pelo nome genérico forma sensível e pouco específica
     * @param string $nome_generico
     * @param string $columns
     * @return array|null
     */
    public function findAllBySimilarName($nome_generico, string $columns = "*"): ?array
    {
        $find = $this->readForLikeSearch("SELECT {$columns} FROM " . self::$entity . " WHERE nome_med LIKE :nome_generico", "nome_generico={$nome_generico}");
        if ($this->fail() || !$find->rowCount()) {
            $this->message = "Produto não encontrado com a grafia informada";
            return null;
        }

        return $find->fetchAll(\PDO::FETCH_CLASS, __CLASS__);
    }

    /**
     * Procura o produto pelo nome genérico de forma exata
     * @param string $nome_generico
     * @param string $columns
     * @return array|null
     */
    public function findAllByExactName($nome_generico, string $columns = "*"): ?array
    {
        $find = $this->read("SELECT {$columns} FROM " . self::$entity . " WHERE nome_med LIKE :nome_generico", "nome_generico={$nome_generico}");
        if ($this->fail() || !$find->rowCount()) {
            $this->message = "Produto não encontrado com a grafia informada";
            return null;
        }
    ;
        return $find->fetchAll(\PDO::FETCH_CLASS, __CLASS__);
    }

    /**
     * Busca todos os resultados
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
     * Responsável por salvar o controlado na base
     * @return null|Controlado
     */
    public function save(): ?Controlado
    {
        //Verifica se os dados requeridos estão válidos
        if (!$this->required()){
            return null;
        }

        //Controlado Update
        if (!empty($this->med_id)) {
            $med_id = $this->med_id;
            // $nome_med = $this->nome_med;
            // $lista = $this->lista;

            $this->update(self::$entity, $this->safe(), "med_id = :med_id", "med_id={$med_id}");

            if ($this->fail()) {
                $this->message = "Erro ao atualizar o princípio ativo, verifique os dados";
            }

            $this->message = "Dados atualizados com sucesso";
        }

        //Controlado Create
        if (empty($this->med_id)) {
            //Verifica se o controlado já existe
            if ($this->find($this->nome_med)){
                $this->message = "O controlado informado já está cadastrado";
                return null;
            }
            $med_id = $this->create(self::$entity, $this->safe());

            if ($this->fail()) {
                $this->message = "Erro ao cadastrar, verifique os dados";
            }

            $this->message = "Cadastro realizado com sucesso";
        }

        $this->data = $this->read("SELECT * FROM " . self::$entity . " WHERE med_id = :med_id", "med_id={$med_id}")->fetch();
        return $this;
    }

    /**
     * @return null|Controlado
     */
    public function destroy(): ?Controlado
    {
        if (!empty($this->med_id)) {
            $this->delete(self::$entity, "med_id = :med_id", "med_id={$this->med_id}");
        }

        if ($this->fail()) {
            $this->message = "Não foi possível remover o medicamento controlado";
            return null;
        }

        $this->message = "Controlado removido com sucesso";
        $this->data = null;
        return $this;
    }
}