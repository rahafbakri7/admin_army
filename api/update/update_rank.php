<?php 
require "../auth_check.php";
require "../config.php";


$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"];
$rank = $data["Rank"];

$stmt = $conn->prepare("UPDATE rank SET Rank = ? WHERE id = ?");
$stmt->bind_param("si", $rank, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Updated"]);
} else {
    echo json_encode(["success" => false, "message" => "Update Failed"]);
}
?>
