<?php 
require "../auth_check.php";
require "../config.php";

$data = json_decode(file_get_contents("php://input"), true);
$Wire = $data["Wire"];

$stmt = $conn->prepare("INSERT INTO wire (Wire) VALUES (?)");
$stmt->bind_param("s", $Wire);
$stmt->execute();

echo json_encode(["success" => true]);
