<?php 
require "../auth_check.php";
require "../config.php";



$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"];
$delegate = $data["delegate"];
$circle = $data["circle"];
$governorate = $data["governorate"];
$city = $data["city_name"];
$rank = $data["rank"];

$stmt = $conn->prepare("
    UPDATE delegate 
    SET delegate=?, circle=?, governorate=?, city_name=?, rank=? 
    WHERE id=?
");
$stmt->bind_param("sssssi", $delegate, $circle, $governorate, $city, $rank, $id);

echo $stmt->execute()
    ? json_encode(["success"=>true])
    : json_encode(["success"=>false]);
?>
