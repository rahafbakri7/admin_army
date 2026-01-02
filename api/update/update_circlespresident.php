<?php 
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"];
$name = $data["circlespresident"];
$circle = $data["circle"];
$rank = $data["rank"];

$stmt = $conn->prepare("UPDATE circlespresident SET circlespresident=?, circle=?, rank=? WHERE id=?");
$stmt->bind_param("sssi", $name, $circle, $rank, $id);

echo json_encode(["success" => $stmt->execute()]);
?>
