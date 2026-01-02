<?php 
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"];

$stmt = $conn->prepare("UPDATE specialty SET isdeleted = 1 WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Deleted"]);
} else {
    echo json_encode(["success" => false, "message" => "Delete Failed"]);
}
?>
