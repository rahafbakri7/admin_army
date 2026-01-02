<?php 
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$specialty = $data["Specialty"];

$stmt = $conn->prepare("INSERT INTO specialty (Specialty, isdeleted) VALUES (?, 0)");
$stmt->bind_param("s", $specialty);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Inserted"]);
} else {
    echo json_encode(["success" => false, "message" => "Insert Failed"]);
}
?>
