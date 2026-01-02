<?php
require "../config.php";
header("Content-Type: application/json");

$id = intval($_GET["id"] ?? 0);

if ($id == 0) {
    echo json_encode(["success" => false, "message" => "Missing ID"]);
    exit;
}

$q = $conn->prepare("SELECT * FROM users WHERE id = ? AND is_deleted = 0 LIMIT 1");
$q->bind_param("i", $id);
$q->execute();
$res = $q->get_result();

if ($res->num_rows == 0) {
    echo json_encode(["success" => false, "message" => "User not found"]);
    exit;
}

echo json_encode(["success" => true, "data" => $res->fetch_assoc()]);
?>
