<?php
require __DIR__ . '/config/conexao.php';

if (!isset($_SESSION['empresa_id'])) {
    header('Location: index.php');
    exit;
}

$empresa_id = (int) $_SESSION['empresa_id'];

// Create ou Update de Vaga
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $titulo    = trim($_POST['titulo']);
    $modelo    = $_POST['modelo'];
    $salario   = $_POST['salario'] !== '' ? (float) str_replace(',', '.', $_POST['salario']) : null;
    $descricao = trim($_POST['descricao']);
    $status    = $_POST['status'] ?? 'Aberta';

    if (!empty($_POST['id_vaga'])) {
        $stmt = $pdo->prepare("UPDATE vagas SET titulo = :titulo, modelo = :modelo, salario = :salario, descricao = :descricao, status = :status WHERE id = :id AND empresa_id = :empresa_id");
        $stmt->execute([
            ':titulo'     => $titulo,
            ':modelo'     => $modelo,
            ':salario'    => $salario,
            ':descricao'  => $descricao,
            ':status'     => $status,
            ':id'         => (int)$_POST['id_vaga'],
            ':empresa_id' => $empresa_id
        ]);
    } else {
        $stmt = $pdo->prepare("INSERT INTO vagas (empresa_id, titulo, modelo, salario, descricao, status) VALUES (:empresa_id, :titulo, :modelo, :salario, :descricao, :status)");
        $stmt->execute([
            ':empresa_id' => $empresa_id,
            ':titulo'     => $titulo,
            ':modelo'     => $modelo,
            ':salario'    => $salario,
            ':descricao'  => $descricao,
            ':status'     => $status
        ]);
    }
    header('Location: vagas.php');
    exit;
}

// Delete
if (isset($_GET['excluir'])) {
    $stmt = $pdo->prepare("DELETE FROM vagas WHERE id = :id AND empresa_id = :empresa_id");
    $stmt->execute([':id' => (int)$_GET['excluir'], ':empresa_id' => $empresa_id]);
    header('Location: vagas.php');
    exit;
}

// Buscar para edição
$vagaEdit = null;
if (isset($_GET['editar'])) {
    $stmt = $pdo->prepare("SELECT * FROM vagas WHERE id = :id AND empresa_id = :empresa_id");
    $stmt->execute([':id' => (int)$_GET['editar'], ':empresa_id' => $empresa_id]);
    $vagaEdit = $stmt->fetch(PDO::FETCH_ASSOC);
}

// Listar vagas da empresa (Read)
$stmt = $pdo->prepare("SELECT * FROM vagas WHERE empresa_id = :empresa_id ORDER BY id DESC");
$stmt->execute([':empresa_id' => $empresa_id]);
$vagas = $stmt->fetchAll(PDO::FETCH_ASSOC);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vagas de Emprego - PI Vagas</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <nav class="navbar">
        <div><strong>Portal de Vagas</strong> | <?= htmlspecialchars($_SESSION['empresa_nome']) ?></div>
        <div>
            <a href="vagas.php">Vagas</a>
            <a href="empresas.php">Empresas</a>
            <a href="logout.php">Sair</a>
        </div>
    </nav>

    <div class="card card-wide">
        <h2>Vagas de Emprego</h2>
        <p class="subtitle">Publique, edite ou encerre oportunidades da sua empresa</p>

        <form method="POST" action="vagas.php" id="form-vagas">
            <input type="hidden" name="id_vaga" value="<?= $vagaEdit['id'] ?? '' ?>">
            <div class="grid-form">
                <div class="form-group">
                    <label for="titulo">Título da Vaga *</label>
                    <input type="text" id="titulo" name="titulo" required value="<?= htmlspecialchars($vagaEdit['titulo'] ?? '') ?>" placeholder="Ex: Desenvolvedor Web Júnior">
                </div>

                <div class="form-group">
                    <label for="modelo">Modelo de Trabalho *</label>
                    <select id="modelo" name="modelo" required>
                        <option value="Presencial" <?= ($vagaEdit['modelo'] ?? '') === 'Presencial' ? 'selected' : '' ?>>Presencial</option>
                        <option value="Híbrido" <?= ($vagaEdit['modelo'] ?? '') === 'Híbrido' ? 'selected' : '' ?>>Híbrido</option>
                        <option value="Remoto" <?= ($vagaEdit['modelo'] ?? '') === 'Remoto' ? 'selected' : '' ?>>Remoto</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="salario">Salário (R$)</label>
                    <input type="number" step="0.01" id="salario" name="salario" value="<?= $vagaEdit['salario'] ?? '' ?>" placeholder="Opcional (ex: 3500.00)">
                </div>

                <div class="form-group">
                    <label for="status">Status *</label>
                    <select id="status" name="status" required>
                        <option value="Aberta" <?= ($vagaEdit['status'] ?? '') === 'Aberta' ? 'selected' : '' ?>>Aberta</option>
                        <option value="Encerrada" <?= ($vagaEdit['status'] ?? '') === 'Encerrada' ? 'selected' : '' ?>>Encerrada</option>
                    </select>
                </div>
            </div>

            <div class="form-group">
                <label for="descricao">Requisitos / Descrição da Vaga</label>
                <textarea id="descricao" name="descricao" rows="2" placeholder="Ex: Conhecimentos em HTML, CSS, PHP e MySQL."><?= htmlspecialchars($vagaEdit['descricao'] ?? '') ?></textarea>
            </div>

            <button type="submit" id="btn-salvar-vaga" class="btn btn-primary" style="width: auto;">
                <?= $vagaEdit ? 'Atualizar Vaga' : 'Publicar Vaga' ?>
            </button>
            <?php if ($vagaEdit): ?>
                <a href="vagas.php" class="btn btn-secondary">Cancelar</a>
            <?php endif; ?>
        </form>

        <table>
            <thead>
                <tr>
                    <th>Título</th>
                    <th>Modelo</th>
                    <th>Salário</th>
                    <th>Status</th>
                    <th>Descrição</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($vagas)): ?>
                    <tr>
                        <td colspan="6" style="text-align: center; color: #5c6b73;">Nenhuma vaga cadastrada até o momento. Preencha o formulário acima para publicar.</td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($vagas as $vaga): ?>
                    <tr>
                        <td><strong><?= htmlspecialchars($vaga['titulo']) ?></strong></td>
                        <td><?= htmlspecialchars($vaga['modelo']) ?></td>
                        <td><?= $vaga['salario'] !== null ? 'R$ ' . number_format($vaga['salario'], 2, ',', '.') : 'A combinar' ?></td>
                        <td><?= htmlspecialchars($vaga['status']) ?></td>
                        <td><?= htmlspecialchars($vaga['descricao']) ?></td>
                        <td>
                            <a href="vagas.php?editar=<?= $vaga['id'] ?>" class="btn btn-warning">Editar</a>
                            <a href="vagas.php?excluir=<?= $vaga['id'] ?>" class="btn btn-danger" onclick="return confirm('Deseja excluir esta vaga?')">Excluir</a>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</body>
</html>