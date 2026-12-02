<?php
require __DIR__ . '/config/conexao.php';
header('Content-Type: application/json; charset=utf-8');

$sessao_id = session_id();
$input = json_decode(file_get_contents('php://input'), true);
$mensagemUsuario = trim($input['mensagem'] ?? '');

if ($mensagemUsuario === '') {
    echo json_encode(['resposta' => 'Por favor, digite uma mensagem para continuarmos.']);
    exit;
}

// Função para registrar mensagens no banco (Banco de Dados e Registro)
function registrarMensagem($pdo, $sessao_id, $remetente, $mensagem, $intencao = null) {
    $stmt = $pdo->prepare("INSERT INTO chat_historico (sessao_id, remetente, mensagem, intencao_detectada) VALUES (:sessao, :rem, :msg, :intencao)");
    $stmt->execute([
        ':sessao'   => $sessao_id,
        ':rem'      => $remetente,
        ':msg'      => $mensagem,
        ':intencao' => $intencao
    ]);
}

// 1. Processamento de Linguagem Natural (PLN) - Detecção de Intenções e Entidades
function analisarPLN($texto) {
    $t = mb_strtolower($texto, 'UTF-8');

    if (preg_match('/\b(reiniciar|recomecar|recomeçar|cancelar|limpar|reset)\b/u', $t)) {
        return 'REINICIAR';
    }
    if (preg_match('/\b(ajuda|duvida|dúvida|dados|obrigatorio|obrigatório|precisa|quais)\b/u', $t)) {
        return 'DUVIDA_DADOS';
    }
    if (preg_match('/\b(gratis|grátis|gratuito|custo|valor|pagar)\b/u', $t)) {
        return 'DUVIDA_CUSTO';
    }
    if (preg_match('/\b(vaga|vagas|emprego|publicar)\b/u', $t)) {
        return 'DUVIDA_VAGAS';
    }
    if (preg_match('/\b(sim|confirmar|confirmo|pode cadastrar|ok|beleza)\b/u', $t)) {
        return 'CONFIRMAR';
    }
    return 'DADO_CADASTRO';
}

$intencao = analisarPLN($mensagemUsuario);
registrarMensagem($pdo, $sessao_id, 'usuario', $mensagemUsuario, $intencao);

// Inicializa o estado do diálogo na sessão (Gerenciamento de Diálogo)
if (!isset($_SESSION['chat_etapa']) || $intencao === 'REINICIAR') {
    $_SESSION['chat_etapa'] = 'razao_social';
    $_SESSION['chat_dados'] = [];
}

$etapa = $_SESSION['chat_etapa'];
$resposta = '';
$preencherFormulario = null;
$cadastroConcluido = false;

// Tratamento de dúvidas fora do fluxo linear (Diálogo Inteligente)
if ($intencao === 'REINICIAR') {
    $resposta = "Fluxo reiniciado! Vamos começar novamente. Qual é a **Razão Social** da sua empresa?";
} elseif ($intencao === 'DUVIDA_DADOS') {
    $resposta = "Para cadastrar sua empresa precisamos de: **Razão Social**, **CNPJ**, **E-mail Corporativo**, **Telefone** (opcional) e **Senha**. Vamos continuar de onde paramos! Informe o dado solicitado anteriormente.";
} elseif ($intencao === 'DUVIDA_CUSTO') {
    $resposta = "O cadastro de empresas e a publicação de vagas no **PI Vagas** são 100% gratuitos! Podemos continuar seu cadastro?";
} elseif ($intencao === 'DUVIDA_VAGAS') {
    $resposta = "Assim que finalizarmos o cadastro da empresa, você terá acesso ao painel para publicar, editar e gerenciar quantas vagas de emprego quiser.";
} else {
    // 2. Gerenciamento de Diálogo Passo a Passo
    switch ($etapa) {
        case 'razao_social':
            if (mb_strlen($mensagemUsuario) < 3) {
                $resposta = "Por favor, informe uma **Razão Social** válida (mínimo 3 caracteres).";
            } else {
                $_SESSION['chat_dados']['razao_social'] = $mensagemUsuario;
                $_SESSION['chat_etapa'] = 'cnpj';
                $resposta = "Ótimo, **{$mensagemUsuario}**! Agora digite o **CNPJ** da empresa (ex: 00.000.000/0001-00).";
            }
            break;

        case 'cnpj':
            $apenasNumeros = preg_replace('/\D/', '', $mensagemUsuario);
            if (strlen($apenasNumeros) !== 14) {
                $resposta = "O CNPJ precisa ter **14 dígitos**. Por favor, digite o CNPJ novamente (ex: 12.345.678/0001-90).";
            } else {
                $_SESSION['chat_dados']['cnpj'] = $mensagemUsuario;
                $_SESSION['chat_etapa'] = 'email';
                $resposta = "CNPJ registrado! Qual será o **e-mail corporativo** para login?";
            }
            break;

        case 'email':
            if (!filter_var($mensagemUsuario, FILTER_VALIDATE_EMAIL)) {
                $resposta = "Esse e-mail não parece válido. Digite um **e-mail corporativo** válido (ex: contato@empresa.com.br).";
            } else {
                $_SESSION['chat_dados']['email'] = $mensagemUsuario;
                $_SESSION['chat_etapa'] = 'telefone';
                $resposta = "Perfeito! Agora informe um **telefone/WhatsApp** comercial (ou digite **pular**).";
            }
            break;

        case 'telefone':
            $tel = mb_strtolower($mensagemUsuario) === 'pular' ? '' : $mensagemUsuario;
            $_SESSION['chat_dados']['telefone'] = $tel;
            $_SESSION['chat_etapa'] = 'senha';
            $resposta = "Quase lá! Crie uma **senha de acesso** com pelo menos 6 caracteres.";
            break;

        case 'senha':
            if (strlen($mensagemUsuario) < 6) {
                $resposta = "Por segurança, a senha deve ter no mínimo **6 caracteres**. Digite uma nova senha:";
            } else {
                $_SESSION['chat_dados']['senha'] = $mensagemUsuario;
                $_SESSION['chat_etapa'] = 'confirmacao';
                $d = $_SESSION['chat_dados'];
                $telTexto = $d['telefone'] !== '' ? $d['telefone'] : 'Não informado';
                $resposta = "Confira os dados coletados:\n" .
                            "• **Razão Social:** {$d['razao_social']}\n" .
                            "• **CNPJ:** {$d['cnpj']}\n" .
                            "• **E-mail:** {$d['email']}\n" .
                            "• **Telefone:** {$telTexto}\n\n" .
                            "Digite **Confirmar** para salvar o cadastro no banco de dados ou **Reiniciar** para corrigir.";
                $preencherFormulario = $d;
            }
            break;

        case 'confirmacao':
            if ($intencao === 'CONFIRMAR') {
                // 3. Execução de Tarefas / Integração com Back-End (Gravação no MySQL)
                $d = $_SESSION['chat_dados'];
                try {
                    $senhaHash = password_hash($d['senha'], PASSWORD_DEFAULT);
                    $stmt = $pdo->prepare("INSERT INTO empresas (razao_social, cnpj, email, telefone, senha) VALUES (:razao, :cnpj, :email, :telefone, :senha)");
                    $stmt->execute([
                        ':razao'    => $d['razao_social'],
                        ':cnpj'     => $d['cnpj'],
                        ':email'    => $d['email'],
                        ':telefone' => $d['telefone'],
                        ':senha'    => $senhaHash
                    ]);

                    $resposta = "Cadastro concluído com sucesso! Sua empresa já está registrada no sistema. Você já pode clicar em **Fazer Login** para entrar.";
                    $cadastroConcluido = true;
                    unset($_SESSION['chat_etapa'], $_SESSION['chat_dados']);
                } catch (PDOException $e) {
                    $resposta = "Não foi possível concluir: este **CNPJ ou E-mail** já está cadastrado no sistema. Digite **Reiniciar** para tentar com outros dados.";
                }
            } else {
                $resposta = "Digite **Confirmar** para finalizar o cadastro ou **Reiniciar** para começar de novo.";
            }
            break;
    }
}

registrarMensagem($pdo, $sessao_id, 'bot', $resposta, $etapa);

echo json_encode([
    'resposta'            => $resposta,
    'preencherFormulario' => $preencherFormulario,
    'cadastroConcluido'   => $cadastroConcluido
]);