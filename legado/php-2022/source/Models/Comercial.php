<?php

namespace Source\Models;
use \Source\Core\Model;

/**
 * Class Comercial
 * A classe Comercial tem as regras de negócio, mas não interage diretamente com o Banco de Dados
 * @package Source\Models
 */
class Comercial extends Model
{
    /**
     * Propriedade: String que contém o nome da tabela na base de dados que o Model vai interagir
     * @var string $entity 
     */
    protected static $entity = "comercial";

    /**
     * Propriedade: Array contendo os campos da tabela da base de dados que são considerados obrigatórios
     * @var array $required\
     */
    protected static $required = ["med_id", "nome_comercial", "forma_farma", "concentracao", "uni_medida", "quant_embalagem"];

    /**
     * Propriedade: Array que contém os campos da tabela da base de dados que não podem ser mudados pelo código,
     * não podedendo usar os métodos de UPDATE ou CREATE
     * @var array $safe
     */
    protected static $safe = ["comercial_id"];

    /**
     * Construe os dados necessários para cadastrar um Comercial
     * @param int $med_id
     * @param string $nome_comercial
     * @param string $forma_farma
     * @param string $concentracao
     * @param string $uni_medida
     * @param int $quant_embalagem
     * @param int $gotas_por_ml
     * @param string $dose_max_dia
     * @param string $bar_code
     * @return null|Comercial
     */
    public function bootstrap(
        int $med_id,
        string $nome_comercial,
        string $forma_farma,
        string $concentracao,
        string $uni_medida,
        int $quant_embalagem = null,
        int $gotas_por_ml = null,
        string $dose_max_dia = null,
        string $bar_code = null): ?Comercial
    {
        $this->med_id = $med_id;
        $this->nome_comercial = $nome_comercial;
        $this->forma_farma = $forma_farma;
        $this->concentracao = $concentracao;
        $this->uni_medida = $uni_medida;
        $this->quant_embalagem = $quant_embalagem;
        $this->gotas_por_ml = $gotas_por_ml;
        $this->dose_max_dia = $dose_max_dia;
        $this->bar_code = $bar_code;

        return $this;
    }

    /**
     * Para buscar o Comercial pelo id forma específica
     * @param int $comercial_id
     * @param string $columns
     * @return array|null
     */
    public function load(int $comercial_id, string $columns = "*"): ?array
    {
        $load = $this->read("SELECT {$columns} FROM " . self::$entity . " WHERE comercial_id = :comercial_id", "comercial_id={$comercial_id}");

        if ($this->fail() || !$load->rowCount()) {
            $this->message = "Produto comercial não encontrado para o id informado";
            return null;
        }

        return $load->fetchAll(\PDO::FETCH_CLASS, __CLASS__);
    }

    /**
     * Procura o produto pelo nome comercial forma específica
     * @param string $nome_comercial
     * @param string $columns
     * @return array|null
     */
    public function findAllByExactName($nome_comercial, string $columns = "*"): ?array
    {
        $find = $this->read("SELECT {$columns} FROM " . self::$entity . " WHERE nome_comercial = :nome_comercial", "nome_comercial={$nome_comercial}");
        if ($this->fail() || !$find->rowCount()) {
            $this->message = "Produto não encontrado com a grafia informada";
            return null;
        }

        return $find->fetchAll(\PDO::FETCH_CLASS, __CLASS__);
    }

    /**
     * Procura o produto pelo nome comercial forma sensível e pouco específica
     * @param string $nome_comercial
     * @param string $columns
     * @return array|null
     */
    public function findAllBySimilarName($nome_comercial, string $columns = "*"): ?array
    {
        $find = $this->readForLikeSearch("SELECT {$columns} FROM " . self::$entity . " WHERE nome_comercial LIKE :nome_comercial", "nome_comercial={$nome_comercial}");
        if ($this->fail() || !$find->rowCount()) {
            $this->message = "Produto não encontrado com a grafia informada";
            return null;
        }
    ;
        return $find->fetchAll(\PDO::FETCH_CLASS, __CLASS__);
    }

    /**
     * Procura o produto comercial pela chave nome genérico de forma específica
     * @param string $nome_med
     * @param string $columns
     * @return array|null
     */
    public function findAllByMedKey($nome_med, string $columns = "*"): ?array
    {
        $find = $this->read("SELECT {$columns} FROM " . self::$entity . " WHERE nome_med = :nome_med", "nome_med={$nome_med}");
        if ($this->fail() || !$find->rowCount()) {
            $this->message = "Produto não encontrado com para o id informado";
            return null;
        }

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
     * Responsável por salvar o Comercial na base
     * @return null|Comercial
     */
    public function save(): ?Comercial
    {
        //Verifica se os dados requeridos estão válidos
        if (!$this->required()){
            return null;
        }

        //Comercial Update
        if (!empty($this->comercial_id)) {
            $comercial_id = $this->comercial_id;

            $this->update(self::$entity, $this->safe(), "comercial_id = :comercial_id", "comercial_id={$comercial_id}");

            if ($this->fail()) {
                $this->message = "Erro ao atualizar o produto comercial, verifique os dados";
            }

            $this->message = "Dados atualizados com sucesso";
        }

        //Comercial Create
        if (empty($this->comercial_id)) {

            $comercial_id = $this->create(self::$entity, $this->safe());

            if ($this->fail()) {
                $this->message = "Erro ao cadastrar, verifique os dados";
            }

            $this->message = "Cadastro realizado com sucesso";
        }

        $this->data = $this->read("SELECT * FROM " . self::$entity . " WHERE comercial_id = :comercial_id", "comercial_id={$comercial_id}")->fetch();
        return $this;
    }

    /**
     * @return null|Comercial
     */
    public function destroy(): ?Comercial
    {
        if (!empty($this->comercial_id)) {
            $this->delete(self::$entity, "comercial_id = :comercial_id", "comercial_id={$this->comercial_id}");
        }

        if ($this->fail()) {
            $this->message = "Não foi possível remover o produto comercial";
            return null;
        }

        $this->message = "Produto comercial removido com sucesso";
        $this->data = null;
        return $this;
    }
}