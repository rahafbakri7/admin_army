<?php 
require "../auth_check.php";
require "../config.php";


$data = json_decode(file_get_contents("php://input"), true);

$delegate = $data["delegate"];
$circle = $data["circle"];
$governorate = $data["governorate"];
$city = $data["city_name"];
$rank = $data["rank"];

$stmt = $conn->prepare("
    INSERT INTO delegate (delegate, circle, governorate, city_name, rank, isdeleted) 
    VALUES (?, ?, ?, ?, ?, 0)
");
$stmt->bind_param("sssss", $delegate, $circle, $governorate, $city, $rank);

echo $stmt->execute()
    ? json_encode(["success"=>true])
    : json_encode(["success"=>false]);
?>
