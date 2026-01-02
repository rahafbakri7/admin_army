<?php 
require "../auth_check.php";
require "../config.php";

 

$data = json_decode(file_get_contents("php://input"), true);

$id  = $data["id"];
$jud = $data["Judiciary"];
$gov = $data["Governorate"];

$stmt = $conn->prepare("UPDATE judiciary SET Judiciary=?, Governorate=? WHERE id=?");
$stmt->bind_param("ssi", $jud, $gov, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Updated"]);
} else {
    echo json_encode(["success" => false, "message" => "Update Failed"]);
}
?>
