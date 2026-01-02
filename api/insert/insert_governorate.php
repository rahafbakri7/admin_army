<?php 
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$gov = $data["Governorate"];
$from = $data["fromNb"];
$to = $data["toNb"];

$stmt = $conn->prepare("INSERT INTO governorate (Governorate, fromNb, toNb, isdeleted) VALUES (?, ?, ?, 0)");
$stmt->bind_param("sss", $gov, $from, $to);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Governorate Added"]);
} else {
    echo json_encode(["success" => false, "message" => "Insert Failed"]);
}

$stmt->close();
$conn->close();
