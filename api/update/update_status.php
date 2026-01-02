<?php
require "../auth_check.php";

require "../config.php";

if (!isset($_POST["id"]) || !isset($_POST["status"])) {
    echo json_encode(["success" => false, "msg" => "Missing parameters"]);
    exit;
}

$id = intval($_POST["id"]);
$status = intval($_POST["status"]);

$sql = "UPDATE military SET status = ? WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $status, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "msg" => $conn->error]);
}
