<?php 
require "../auth_check.php";
require "../config.php";


$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"];
$specialty = $data["Specialty"];

$stmt = $conn->prepare("UPDATE specialty SET Specialty = ? WHERE id = ?");
$stmt->bind_param("si", $specialty, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Updated"]);
} else {
    echo json_encode(["success" => false, "message" => "Update Failed"]);
}
?>
