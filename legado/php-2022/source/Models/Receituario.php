<?php

namespace Source\Models;

/**
 * Class Receituario
 * A classe Receituario é o modelo para os receituários
 * @package Source\Models
 */
class Receituario
{
    /** @var object|null */
    public $data;

    /** @var string|null */
    public $classeSubstancia;    

    /** @var bool|null */
    public $notificacaoDeReceita;

    /** @var string|null */
    public $tipoDeReceita;

    /** @var string|null */
    public $corDaReceita;

    /** @var string|null */
    public $abrangencia;

    /** @var bool|null */
    public $responsabilidadePrescritor;

    /** @var bool|null */
    public $termoConsentimento;

    /** @var string|null */
    public $limitePorPrescricao;

    /** @var int|null */
    public $diasMaxTratamento;

    /** @var int|null */
    public $substanciasPorPrescricao; 

    /** @var int|null */
    public $validadeEmDias;

    /** @var bool|null */
    public $emergencia;

    /** @var bool|null */
    public $cpfDoPrescritor;

    /** @var bool|null */
    public $cid;

    /** @var string|null */
    public $carimbo;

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
}