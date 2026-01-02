<?php 
require "../auth_check.php";
ini_set("display_errors", 1);
ini_set("display_startup_errors", 1);
error_reporting(E_ALL);



if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require "../config.php";

/* ================================
   VALIDATE ID
================================ */
if (!isset($_POST["id"])) {
    echo json_encode(["success" => false, "message" => "Missing ID"]);
    exit;
}

$id = intval($_POST["id"]);
if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid ID"]);
    exit;
}

/* ================================
   UPLOAD DIRECTORY
================================ */
$uploadDir = "../uploads/";
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

/* ================================
   IMAGE UPLOAD FUNCTION
================================ */
function saveImage($field, $uploadDir)
{
    if (!isset($_FILES[$field])) return null;
    if ($_FILES[$field]["error"] !== UPLOAD_ERR_OK) return null;

    $ext = pathinfo($_FILES[$field]["name"], PATHINFO_EXTENSION);
    $newName = uniqid() . "." . $ext;
    $path = $uploadDir . $newName;

    move_uploaded_file($_FILES[$field]["tmp_name"], $path);
    return $newName;
}

/* ================================
   AUTO SET EDIT DATE
================================ */
$dateofedit = date("Y-m-d H:i:s");

/* ================================
   FIELDS (MATCH DB)
================================ */
$fields = [
    "affiliation_number", "new_affiliation_number", "military_affiliation_number",
    "affiliation_date", "photo", "affiliated_province", "Circle", "commissariat",
    "Name", "surname", "father_name", "mother_name", "sex", "date_of_birth",
    "place_of_birth", "Governorate", "marital_status", "blood_type",
    "souls_registry", "the_township_register_of_souls", "Spend_the_registry_of_souls",
    "place_and_address_of_premanent_pens", "telephone", "land_line",
    "Rank_at_the_end_of_service", "wire", "Jurisdiction", "Service_start_date",
    "service_end_date", "Length_of_service", "Reason_for_termination_of_service",
    "current_administrative_situation", "current_work", "current_place_work",
    "current_phonenumber_work", "Favorite_job_after_service", "hobbies",
    "practice_language", "affiliation_place", "date", "health_status",
    "Relatives_on_the_shoulder", "social_situations", "value_of_the_shoulder",
    "income", "Deposit_of_the_bank", "name_of_the_bank", "Lawsuits",
    "number_wife", "number_child", "judicature", "province2", "judicature2",
    "city_name", "street_name", "status", "computer", "retiremenet_number",
    "name_emergency_person", "emergency_phone", "work_info", "person_who_filled",
    "email_address", "fullname", "photo_ekhraj_kayd", "photo_id_card",
    "photo_service_card", "receiptnumber", "receiptdate", "printcard",
    "dateprintcard", "imageuser"
];

/* ================================
   BUILD UPDATE QUERY
================================ */
$setParts = [];

/* 🔥 FORCE dateofedit */
$setParts[] = "dateofedit='$dateofedit'";

foreach ($fields as $f) {

    // Skip images (handled separately)
    if (in_array($f, ["photo", "photo_ekhraj_kayd", "photo_id_card", "photo_service_card"])) {
        continue;
    }

    if (isset($_POST[$f])) {
        $value = $conn->real_escape_string($_POST[$f]);
        $setParts[] = "$f='$value'";
    }
}

/* ================================
   HANDLE IMAGE UPDATES (OPTIONAL)
================================ */
$imageFields = [
    "photo",
    "photo_ekhraj_kayd",
    "photo_id_card",
    "photo_service_card"
];

foreach ($imageFields as $img) {
    $saved = saveImage($img, $uploadDir);
    if ($saved !== null) {
        $setParts[] = "$img='$saved'";
    }
}

/* ================================
   EXECUTE UPDATE
================================ */
$sql = "UPDATE military SET " . implode(", ", $setParts) . " WHERE id=$id";

if (!$conn->query($sql)) {
    echo json_encode(["success" => false, "message" => "SQL Error: " . $conn->error]);
    exit;
}

/* ================================
   UPDATE CHILDREN
================================ */
$children = isset($_POST["children"]) ? json_decode($_POST["children"], true) : [];

$conn->query("DELETE FROM child WHERE id_military=$id");

if (!empty($children)) {
    foreach ($children as $child) {
        $sqlChild = "INSERT INTO child (child_name, date_of_birth, wifename, id_military, gender)
                     VALUES (?, ?, ?, ?, ?)";
        $stmtChild = $conn->prepare($sqlChild);
        $stmtChild->bind_param(
            "sssis",
            $child["child_name"],
            $child["date_of_birth"],
            $child["wifename"],
            $id,
            $child["gender"]
        );
        $stmtChild->execute();
        $stmtChild->close();
    }
}

/* ================================
   UPDATE CARS
================================ */
$cars = isset($_POST["cars"]) ? json_decode($_POST["cars"], true) : [];

$conn->query("DELETE FROM car WHERE id_military=$id");

if (!empty($cars)) {
    foreach ($cars as $car) {
        $carColor = $car["car_color"] ?? ($car["color"] ?? "");

        $sqlCar = "INSERT INTO car (car_type, car_number, color, id_military)
                   VALUES (?, ?, ?, ?)";
        $stmtCar = $conn->prepare($sqlCar);
        $stmtCar->bind_param(
            "sssi",
            $car["car_type"],
            $car["car_number"],
            $carColor,
            $id
        );
        $stmtCar->execute();
        $stmtCar->close();
    }
}

/* ================================
   RESPONSE
================================ */
echo json_encode([
    "success" => true,
    "message" => "Record updated successfully"
]);

$conn->close();
?>
