<?php
require "../auth_check.php";
require "../config.php";


$data = json_decode(file_get_contents("php://input"), true);

$secretary = $data["secretary"];
$governorate = $data["governorate"];
$rank = $data["rank"];

$stmt = $conn->prepare("INSERT INTO governoratesecretary (secretary, governorate, rank) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $secretary, $governorate, $rank);

echo $stmt->execute()
    ? json_encode(["success" => true])
    : json_encode(["success" => false]);
?>
