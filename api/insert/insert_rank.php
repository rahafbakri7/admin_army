<?php 
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$rank = $data["Rank"];

$stmt = $conn->prepare("INSERT INTO rank (Rank, isdeleted) VALUES (?, 0)");
$stmt->bind_param("s", $rank);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Inserted"]);
} else {
    echo json_encode(["success" => false, "message" => "Insert Failed"]);
}
?>
