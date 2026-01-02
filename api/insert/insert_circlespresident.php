<?php 
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$name = $data["circlespresident"];
$circle = $data["circle"];
$rank = $data["rank"];

$stmt = $conn->prepare("INSERT INTO circlespresident (circlespresident, circle, rank, isdeleted) VALUES (?, ?, ?, 0)");
$stmt->bind_param("sss", $name, $circle, $rank);

echo json_encode(["success" => $stmt->execute()]);
?>
