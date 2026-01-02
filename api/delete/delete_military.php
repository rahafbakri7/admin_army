<?php
require "../auth_check.php";
require "../config.php";

if (!isset($_POST["id"])) {
    echo json_encode(["success" => false, "msg" => "Missing ID"]);
    exit;
}

$id = intval($_POST["id"]);

$sql = "DELETE FROM military WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "msg" => $conn->error]);
}
