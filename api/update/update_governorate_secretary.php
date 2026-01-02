<?php 
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"];
$secretary = $data["secretary"];
$governorate = $data["governorate"];
$rank = $data["rank"];

$stmt = $conn->prepare("UPDATE governoratesecretary 
                        SET secretary=?, governorate=?, rank=? 
                        WHERE id=?");
$stmt->bind_param("sssi", $secretary, $governorate, $rank, $id);

echo $stmt->execute()
    ? json_encode(["success" => true])
    : json_encode(["success" => false]);
?>
