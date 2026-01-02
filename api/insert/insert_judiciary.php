<?php
require "../auth_check.php";
require "../config.php";


$data = json_decode(file_get_contents("php://input"), true);

$jud = $data["Judiciary"];
$gov = $data["Governorate"];

$stmt = $conn->prepare("INSERT INTO judiciary (Judiciary, Governorate, isdeleted) VALUES (?, ?, 0)");
$stmt->bind_param("ss", $jud, $gov);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Inserted"]);
} else {
    echo json_encode(["success" => false, "message" => "Insert Failed"]);
}
?>
