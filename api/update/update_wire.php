<?php 
require "../auth_check.php";
require "../config.php";


$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"];
$Wire = $data["Wire"];

$stmt = $conn->prepare("UPDATE wire SET Wire=? WHERE id=?");
$stmt->bind_param("si", $Wire, $id);
$stmt->execute();

echo json_encode(["success" => true]);
