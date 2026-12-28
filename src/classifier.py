
import torch
from torch import nn
from torchvision import models


class CropDiseaseClassifier:
    """
    MobileNetV3 Small classifier for crop disease detection.
    """

    def __init__(self, num_classes, device=None):

        if not isinstance(num_classes, int) or num_classes <= 0:
            raise ValueError(
                "num_classes must be a positive integer."
            )

        self.device = device or torch.device(
            "cuda" if torch.cuda.is_available() else "cpu"
        )

        self.num_classes = num_classes

        # Create MobileNetV3 Small architecture.
        self.model = models.mobilenet_v3_small(
            weights=None
        )

        # Replace the final classification layer.
        input_features = self.model.classifier[-1].in_features

        self.model.classifier[-1] = nn.Linear(
            input_features,
            num_classes
        )

        self.model = self.model.to(self.device)

        self.model.eval()

        self.is_loaded = False

    def load_weights(self, model_path):
        """
        Load trained model weights.

        Supports:
        1. A direct state dictionary.
        2. A checkpoint containing model_state_dict.
        """

        try:
            checkpoint = torch.load(
                model_path,
                map_location=self.device,
                weights_only=True
            )

        except TypeError:
            # Compatibility with older PyTorch versions.
            checkpoint = torch.load(
                model_path,
                map_location=self.device
            )

        if (
            isinstance(checkpoint, dict)
            and "model_state_dict" in checkpoint
        ):
            state_dict = checkpoint["model_state_dict"]
        else:
            state_dict = checkpoint

        if not isinstance(state_dict, dict):
            raise ValueError(
                "Invalid model checkpoint format."
            )

        try:
            self.model.load_state_dict(
                state_dict,
                strict=True
            )

        except RuntimeError as error:
            raise RuntimeError(
                "Model weights do not match the "
                "MobileNetV3 Small architecture. "
                "Check the model file and number of classes."
            ) from error

        self.model.eval()

        self.is_loaded = True

    def _validate_prediction_inputs(
        self,
        image_tensor,
        class_names
    ):
        """
        Validate image tensor and class names.
        """

        if not isinstance(image_tensor, torch.Tensor):
            raise TypeError(
                "image_tensor must be a PyTorch tensor."
            )

        if image_tensor.ndim != 4:
            raise ValueError(
                "Image tensor must have shape "
                "(batch, channels, height, width)."
            )

        if image_tensor.shape[0] < 1:
            raise ValueError(
                "Image tensor batch cannot be empty."
            )

        if image_tensor.shape[1] != 3:
            raise ValueError(
                "Expected an RGB image with 3 channels."
            )

        if not isinstance(class_names, (list, tuple)):
            raise TypeError(
                "class_names must be a list or tuple."
            )

        if len(class_names) != self.num_classes:
            raise ValueError(
                f"Expected {self.num_classes} class names, "
                f"but received {len(class_names)}."
            )

        if not self.is_loaded:
            raise RuntimeError(
                "Model weights have not been loaded."
            )

    def predict(self, image_tensor, class_names):
        """
        Predict the most likely crop disease.

        Returns:
            disease_name, confidence_percentage
        """

        self._validate_prediction_inputs(
            image_tensor,
            class_names
        )

        self.model.eval()

        image_tensor = image_tensor.to(
            self.device
        )

        with torch.inference_mode():

            outputs = self.model(image_tensor)

            probabilities = torch.softmax(
                outputs,
                dim=1
            )

            confidence, prediction = torch.max(
                probabilities,
                dim=1
            )

        # This method returns one prediction.
        if image_tensor.shape[0] != 1:
            raise ValueError(
                "predict() accepts one image at a time."
            )

        class_index = prediction.item()

        disease = class_names[class_index]

        confidence_percent = (
            confidence.item() * 100
        )

        return (
            disease,
            round(confidence_percent, 2)
        )

    def predict_top_k(
        self,
        image_tensor,
        class_names,
        k=3
    ):
        """
        Return the top-k disease predictions.
        """

        self._validate_prediction_inputs(
            image_tensor,
            class_names
        )

        if not isinstance(k, int) or k < 1:
            raise ValueError(
                "k must be a positive integer."
            )

        if k > self.num_classes:
            raise ValueError(
                f"k cannot exceed {self.num_classes}."
            )

        if image_tensor.shape[0] != 1:
            raise ValueError(
                "predict_top_k() accepts one image at a time."
            )

        self.model.eval()

        image_tensor = image_tensor.to(
            self.device
        )

        with torch.inference_mode():

            outputs = self.model(image_tensor)

            probabilities = torch.softmax(
                outputs,
                dim=1
            )

            values, indices = torch.topk(
                probabilities,
                k=k,
                dim=1
            )

        results = []

        for probability, index in zip(
            values[0],
            indices[0]
        ):

            results.append({
                "disease": class_names[index.item()],
                "confidence": round(
                    probability.item() * 100,
                    2
                )
            })

        return results
